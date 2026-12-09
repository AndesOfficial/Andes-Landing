import React, { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { useLocation } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';
import { subscribeToUserOrders } from '../services/orderService';
import {
  COMPLAINT_CATEGORIES,
  subscribeToUserComplaints,
  uploadComplaintPhotos,
  submitNormalComplaint,
  submitHostelComplaint,
  cancelUserComplaint,
} from '../services/complaintService';
import ConfirmModal from '../components/common/ConfirmModal';
import {
  FaCamera,
  FaLifeRing,
  FaPaperPlane,
  FaTimes,
  FaCheckCircle,
  FaClock,
} from 'react-icons/fa';

const statusBadge = (raw) => {
  const s = String(raw || 'open').toLowerCase();
  if (s === 'resolved' || s === 'closed') {
    return 'bg-emerald-50 text-emerald-700 border-emerald-200';
  }
  if (s === 'cancelled') {
    return 'bg-slate-100 text-slate-600 border-slate-200';
  }
  if (s === 'in_progress' || s === 'in progress') {
    return 'bg-amber-50 text-amber-800 border-amber-200';
  }
  return 'bg-brand-light text-brand border-brand/20';
};

const ComplaintsPage = () => {
  const { currentUser } = useAuth();
  const location = useLocation();

  const isHostelUser =
    currentUser?.isMitwpu === true || Boolean(currentUser?.hostelProfile?.hostel);

  const [orders, setOrders] = useState([]);
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);

  // Form state
  const [complaintType, setComplaintType] = useState('regular'); // 'regular' | 'hostel'
  const [orderId, setOrderId] = useState(location.state?.orderId || '');
  const [category, setCategory] = useState(COMPLAINT_CATEGORIES[0]);
  const [description, setDescription] = useState('');
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [previews, setPreviews] = useState([]);
  const [submitting, setSubmitting] = useState(false);

  // Cancel modal
  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelling, setCancelling] = useState(false);

  useEffect(() => {
    if (!currentUser?.uid) {
      setLoading(false);
      return;
    }
    const unsubOrders = subscribeToUserOrders(currentUser.uid, (list) =>
      setOrders(list.slice(0, 15))
    );
    const unsubComplaints = subscribeToUserComplaints(currentUser.uid, (list) => {
      setComplaints(list);
      setLoading(false);
    });
    return () => {
      unsubOrders();
      unsubComplaints();
    };
  }, [currentUser?.uid]);

  const handleFileChange = (e) => {
    const incoming = Array.from(e.target.files || []);
    if (incoming.length === 0) return;

    const merged = [...selectedFiles, ...incoming].slice(0, 4);
    if (selectedFiles.length + incoming.length > 4) {
      toast.info('You can attach up to 4 photos per complaint.');
    }
    setSelectedFiles(merged);
    setPreviews(merged.map((f) => URL.createObjectURL(f)));
  };

  const removePhoto = (index) => {
    const next = selectedFiles.filter((_, i) => i !== index);
    setSelectedFiles(next);
    setPreviews(next.map((f) => URL.createObjectURL(f)));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!currentUser?.uid) return;
    if (description.trim().length < 10) {
      toast.error('Please describe your issue in at least 10 characters.');
      return;
    }

    setSubmitting(true);
    try {
      const folder =
        complaintType === 'hostel' ? 'complaints' : 'normal_complaint_photos';
      const photoUrls =
        selectedFiles.length > 0
          ? await uploadComplaintPhotos(currentUser.uid, selectedFiles, folder)
          : [];

      if (complaintType === 'hostel') {
        await submitHostelComplaint({
          user: currentUser,
          orderId,
          hostel: currentUser?.hostelProfile?.hostel || 'Hostel',
          room: currentUser?.hostelProfile?.room || 'N/A',
          description,
          photoUrls,
        });
      } else {
        await submitNormalComplaint({
          user: currentUser,
          orderId,
          category,
          description,
          photoUrls,
        });
      }

      toast.success('Support ticket submitted! Our Pune team will follow up shortly.');
      setDescription('');
      setOrderId('');
      setSelectedFiles([]);
      setPreviews([]);
    } catch (err) {
      toast.error(err?.message || 'Could not submit complaint. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmCancel = async () => {
    if (!cancelTarget) return;
    setCancelling(true);
    try {
      await cancelUserComplaint(cancelTarget.collectionName, cancelTarget.id);
      toast.success('Ticket cancelled.');
      setCancelTarget(null);
    } catch (err) {
      toast.error(err?.message || 'Could not cancel this ticket.');
    } finally {
      setCancelling(false);
    }
  };

  return (
    <div className="space-y-6">
      <Helmet>
        <title>Help & Complaints | Andes Laundry</title>
      </Helmet>

      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0F172A]">
          Help & complaints
        </h1>
        <p className="text-sm text-[#475569] mt-0.5">
          Raise an order issue with up to 4 photos and track resolution status live.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Raise Complaint Form */}
        <section className="lg:col-span-5 bg-white rounded-2xl border border-[#E2E8F0] shadow-soft p-6 space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-brand-light text-brand flex items-center justify-center">
              <FaLifeRing size={16} />
            </div>
            <div>
              <h2 className="font-display font-bold text-base text-[#0F172A]">Raise an issue</h2>
              <p className="text-xs text-[#475569]">Direct to our Pune quality & store team</p>
            </div>
          </div>

          {isHostelUser && (
            <div className="inline-flex bg-[#F8FAFC] p-1 rounded-xl border border-[#E2E8F0] w-full">
              <button
                type="button"
                onClick={() => setComplaintType('regular')}
                className={`flex-1 py-2 rounded-lg text-xs font-semibold ${
                  complaintType === 'regular' ? 'bg-white text-[#0F172A] shadow-sm' : 'text-[#475569]'
                }`}
              >
                Regular order
              </button>
              <button
                type="button"
                onClick={() => setComplaintType('hostel')}
                className={`flex-1 py-2 rounded-lg text-xs font-semibold ${
                  complaintType === 'hostel' ? 'bg-white text-[#0F172A] shadow-sm' : 'text-[#475569]'
                }`}
              >
                Hostel order
              </button>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {complaintType === 'regular' && (
              <div>
                <label className="block text-xs font-semibold text-[#475569] mb-1.5">
                  Related order (optional)
                </label>
                <select
                  value={orderId}
                  onChange={(e) => setOrderId(e.target.value)}
                  className="input-field"
                >
                  <option value="">General issue (no specific order)</option>
                  {orders.map((o) => (
                    <option key={o.id} value={o.id}>
                      #{String(o.id).slice(-8).toUpperCase()} — ₹
                      {Number(o.totalCost ?? o.originalTotalCost ?? 0).toFixed(0)} ({o.status || 'pending'})
                    </option>
                  ))}
                </select>
              </div>
            )}

            {complaintType === 'regular' && (
              <div>
                <label className="block text-xs font-semibold text-[#475569] mb-1.5">
                  Category
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="input-field"
                >
                  {COMPLAINT_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-[#475569] mb-1.5">
                Describe what happened
              </label>
              <textarea
                rows={4}
                required
                minLength={10}
                maxLength={1500}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Share garment details, order info, or how we can help..."
                className="input-field"
              />
            </div>

            {/* Photo uploader (up to 4) */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-semibold text-[#475569]">
                  Attach photos (up to 4, max 5 MB each)
                </label>
                <span className="text-[11px] text-[#475569]">{selectedFiles.length}/4</span>
              </div>

              {previews.length > 0 && (
                <div className="grid grid-cols-4 gap-2 mb-2.5">
                  {previews.map((src, idx) => (
                    <div
                      key={idx}
                      className="relative aspect-square rounded-xl overflow-hidden border border-[#E2E8F0] bg-slate-50"
                    >
                      <img src={src} alt={`Attachment ${idx + 1}`} className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() => removePhoto(idx)}
                        className="absolute top-1 right-1 w-5 h-5 rounded-full bg-slate-900/70 text-white flex items-center justify-center"
                        aria-label="Remove photo"
                      >
                        <FaTimes size={9} />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {selectedFiles.length < 4 && (
                <label className="flex items-center justify-center gap-2 py-3 px-4 rounded-xl border border-dashed border-slate-300 bg-[#F8FAFC] hover:border-brand hover:text-brand text-xs font-semibold text-[#475569] cursor-pointer transition-colors">
                  <FaCamera size={13} />
                  <span>Add photo</span>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </label>
              )}
            </div>

            <button type="submit" disabled={submitting} className="btn-primary w-full py-3">
              <FaPaperPlane size={12} />
              <span>{submitting ? 'Submitting...' : 'Submit issue'}</span>
            </button>
          </form>
        </section>

        {/* My Complaints History */}
        <section className="lg:col-span-7 space-y-3">
          <h2 className="font-display text-lg font-bold text-[#0F172A]">
            Your tickets ({complaints.length})
          </h2>

          {loading ? (
            <div className="space-y-3 animate-pulse">
              {[1, 2].map((n) => (
                <div key={n} className="h-28 bg-white rounded-2xl border border-[#E2E8F0]" />
              ))}
            </div>
          ) : complaints.length === 0 ? (
            <div className="bg-white rounded-2xl border border-[#E2E8F0] p-10 text-center">
              <p className="text-sm font-semibold text-[#0F172A]">No open issues</p>
              <p className="text-xs text-[#475569] mt-1">
                Whenever you report an issue on web or mobile, you can track updates here.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {complaints.map((c) => {
                const statusLower = String(c.status || 'open').toLowerCase();
                const canCancel = statusLower === 'open' || statusLower === 'in_progress';
                return (
                  <article
                    key={`${c.collectionName}_${c.id}`}
                    className="bg-white rounded-2xl border border-[#E2E8F0] shadow-soft p-5 space-y-3"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-semibold text-sm text-[#0F172A]">
                            {c.category || (c.collectionName === 'complaint' ? 'Hostel issue' : 'Order support')}
                          </span>
                          {c.orderId && (
                            <span className="font-mono text-[11px] bg-slate-100 text-[#475569] px-2 py-0.5 rounded">
                              Order #{String(c.orderId).slice(-8).toUpperCase()}
                            </span>
                          )}
                        </div>
                        {c.createdAt?.toDate && (
                          <p className="text-xs text-[#475569] mt-0.5 inline-flex items-center gap-1">
                            <FaClock size={10} />
                            {c.createdAt.toDate().toLocaleDateString('en-IN', {
                              day: 'numeric',
                              month: 'short',
                              year: 'numeric',
                            })}
                          </p>
                        )}
                      </div>

                      <span
                        className={`text-xs font-semibold px-2.5 py-1 rounded-full border capitalize ${statusBadge(
                          c.status
                        )}`}
                      >
                        {String(c.status || 'open').replace('_', ' ')}
                      </span>
                    </div>

                    <p className="text-sm text-[#475569] leading-relaxed">{c.issue}</p>

                    {Array.isArray(c.photoUrls) && c.photoUrls.length > 0 && (
                      <div className="flex flex-wrap gap-2">
                        {c.photoUrls.map((url, idx) => (
                          <a
                            key={idx}
                            href={url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="w-16 h-16 rounded-xl overflow-hidden border border-[#E2E8F0] block"
                          >
                            <img src={url} alt={`Photo ${idx + 1}`} className="w-full h-full object-cover" />
                          </a>
                        ))}
                      </div>
                    )}

                    {c.adminNote && (
                      <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 flex items-start gap-2">
                        <FaCheckCircle className="text-emerald-600 mt-0.5 shrink-0" />
                        <div>
                          <span className="font-semibold">Team response: </span>
                          <span>{c.adminNote}</span>
                        </div>
                      </div>
                    )}

                    {canCancel && (
                      <div className="pt-2 border-t border-slate-100 flex justify-end">
                        <button
                          type="button"
                          onClick={() => setCancelTarget(c)}
                          className="text-xs font-semibold text-red-600 hover:underline"
                        >
                          Cancel ticket
                        </button>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>

      <ConfirmModal
        open={Boolean(cancelTarget)}
        title="Cancel this support ticket?"
        description="This ticket will be marked as cancelled."
        confirmLabel="Cancel ticket"
        loading={cancelling}
        onConfirm={handleConfirmCancel}
        onCancel={() => setCancelTarget(null)}
      />
    </div>
  );
};

export default ComplaintsPage;
