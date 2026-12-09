import React, { useEffect, useMemo, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';
import {
  fetchHostelPartners,
  subscribeToHostelOrders,
  computeMonthlyHostelKg,
  isUnlimitedLaundryHostel,
  saveHostelProfile,
  submitHostelPickup,
  hostelStatusLabel,
  normalizeHostelStatus,
} from '../services/hostelService';
import ConfirmModal from '../components/common/ConfirmModal';
import {
  FaBuilding,
  FaCheckCircle,
  FaClock,
  FaEdit,
  FaPaperPlane,
  FaTshirt,
} from 'react-icons/fa';

const HostelOrdersPage = () => {
  const { currentUser, refreshCurrentUser } = useAuth();
  const [hostels, setHostels] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(true);
  const [tab, setTab] = useState('active');

  // Resident profile state
  const existingProfile = currentUser?.hostelProfile || {};
  const [editingProfile, setEditingProfile] = useState(!existingProfile.hostel || !existingProfile.room);
  const [residentName, setResidentName] = useState(
    existingProfile.name || currentUser?.name || currentUser?.fullName || ''
  );
  const [selectedHostel, setSelectedHostel] = useState(existingProfile.hostel || '');
  const [roomNumber, setRoomNumber] = useState(existingProfile.room || existingProfile['room '] || '');
  const [savingProfile, setSavingProfile] = useState(false);

  // Pickup request state
  const [clothesCount, setClothesCount] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [limitConfirmOpen, setLimitConfirmOpen] = useState(false);

  useEffect(() => {
    fetchHostelPartners().then((list) => {
      setHostels(list);
      if (!selectedHostel && list.length > 0 && !existingProfile.hostel) {
        setSelectedHostel(list[0].name);
      }
    });
  }, []);

  useEffect(() => {
    if (!currentUser?.uid) {
      setLoadingOrders(false);
      return;
    }
    return subscribeToHostelOrders(
      currentUser.uid,
      (list) => {
        setOrders(list);
        setLoadingOrders(false);
      },
      () => setLoadingOrders(false)
    );
  }, [currentUser?.uid]);

  const usedMonthKg = useMemo(() => computeMonthlyHostelKg(orders), [orders]);
  const unlimited = isUnlimitedLaundryHostel(selectedHostel);
  const remainingKg = Math.max(0, Number((10 - usedMonthKg).toFixed(2)));

  const activeOrders = useMemo(
    () =>
      orders.filter((o) => {
        const s = normalizeHostelStatus(o.status);
        return s !== 'completed' && s !== 'cancelled';
      }),
    [orders]
  );

  const pastOrders = useMemo(
    () =>
      orders.filter((o) => {
        const s = normalizeHostelStatus(o.status);
        return s === 'completed' || s === 'cancelled';
      }),
    [orders]
  );

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (!currentUser?.uid) return;
    setSavingProfile(true);
    try {
      await saveHostelProfile(currentUser.uid, {
        name: residentName,
        hostel: selectedHostel,
        room: roomNumber,
      });
      await refreshCurrentUser?.();
      setEditingProfile(false);
      toast.success('Hostel details saved!');
    } catch (err) {
      toast.error(err?.message || 'Could not save hostel profile.');
    } finally {
      setSavingProfile(false);
    }
  };

  const executePickupSubmit = async () => {
    setLimitConfirmOpen(false);
    setSubmitting(true);
    try {
      const res = await submitHostelPickup({
        hostel: selectedHostel,
        room: roomNumber,
        clothes: clothesCount,
        name: residentName,
        userEmail: currentUser?.email || '',
        userMobile: currentUser?.mobile || currentUser?.phoneNumber || '',
      });
      toast.success(
        res?.scheduledLabel
          ? `Pickup request submitted for ${res.scheduledLabel}!`
          : 'Hostel pickup request submitted!'
      );
      setClothesCount('');
    } catch (err) {
      toast.error(err?.message || 'Could not submit hostel pickup request.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRequestPickup = (e) => {
    e.preventDefault();
    if (editingProfile || !selectedHostel || !roomNumber.trim()) {
      toast.error('Please save your hostel and room details first.');
      return;
    }
    const count = parseInt(clothesCount, 10);
    if (!count || count < 1 || count > 200) {
      toast.error('Please enter a valid number of clothes (1–200).');
      return;
    }

    const estKg = count * 0.25;
    if (!unlimited && estKg > remainingKg) {
      setLimitConfirmOpen(true);
      return;
    }

    executePickupSubmit();
  };

  const displayedOrders = tab === 'active' ? activeOrders : pastOrders;

  return (
    <div className="space-y-6">
      <Helmet>
        <title>Hostel Laundry | Andes Laundry</title>
      </Helmet>

      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0F172A]">
          Hostel laundry
        </h1>
        <p className="text-sm text-[#475569] mt-0.5">
          MITWPU & Tribe resident pickups—synced directly with campus rider schedules.
        </p>
      </div>

      {/* Resident Profile & Allowance Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Resident Profile */}
        <section className="lg:col-span-6 bg-white rounded-2xl border border-[#E2E8F0] shadow-soft p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-brand-light text-brand flex items-center justify-center">
                <FaBuilding size={15} />
              </div>
              <div>
                <h2 className="font-display font-bold text-base text-[#0F172A]">
                  Resident profile
                </h2>
                <p className="text-xs text-[#475569]">Used for every hostel pickup</p>
              </div>
            </div>
            {!editingProfile && (
              <button
                type="button"
                onClick={() => setEditingProfile(true)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand hover:underline"
              >
                <FaEdit size={11} />
                <span>Edit</span>
              </button>
            )}
          </div>

          {editingProfile ? (
            <form onSubmit={handleSaveProfile} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-[#475569] mb-1">Full name</label>
                <input
                  type="text"
                  required
                  value={residentName}
                  onChange={(e) => setResidentName(e.target.value)}
                  className="input-field"
                  placeholder="Your full name"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#475569] mb-1">Hostel</label>
                <select
                  required
                  value={selectedHostel}
                  onChange={(e) => setSelectedHostel(e.target.value)}
                  className="input-field"
                >
                  <option value="">Select your hostel</option>
                  {hostels.map((h) => (
                    <option key={h.id} value={h.name}>
                      {h.name}
                    </option>
                  ))}
                  {selectedHostel && !hostels.some((h) => h.name === selectedHostel) && (
                    <option value={selectedHostel}>{selectedHostel}</option>
                  )}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#475569] mb-1">Room number</label>
                <input
                  type="text"
                  required
                  value={roomNumber}
                  onChange={(e) => setRoomNumber(e.target.value)}
                  className="input-field"
                  placeholder="e.g. B-204"
                />
              </div>

              <div className="flex gap-2 pt-1">
                {existingProfile.hostel && (
                  <button
                    type="button"
                    onClick={() => setEditingProfile(false)}
                    className="btn-secondary flex-1"
                  >
                    Cancel
                  </button>
                )}
                <button type="submit" disabled={savingProfile} className="btn-primary flex-1">
                  {savingProfile ? 'Saving...' : 'Save hostel details'}
                </button>
              </div>
            </form>
          ) : (
            <div className="bg-[#F8FAFC] rounded-xl border border-[#E2E8F0] p-4 space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-[#475569]">Name</span>
                <span className="font-semibold text-[#0F172A]">{residentName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#475569]">Hostel</span>
                <span className="font-semibold text-[#0F172A]">{selectedHostel}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#475569]">Room</span>
                <span className="font-semibold text-[#0F172A]">{roomNumber}</span>
              </div>
              <div className="flex justify-between pt-2 border-t border-[#E2E8F0]">
                <span className="text-[#475569]">Monthly free quota</span>
                <span className="font-semibold text-emerald-700">
                  {unlimited ? 'Unlimited (Tribe Viman Nagar)' : `${remainingKg} kg / 10 kg left`}
                </span>
              </div>
            </div>
          )}
        </section>

        {/* Submit Pickup Form */}
        <section className="lg:col-span-6 bg-white rounded-2xl border border-[#E2E8F0] shadow-soft p-6 space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-brand-light text-brand flex items-center justify-center">
              <FaTshirt size={15} />
            </div>
            <div>
              <h2 className="font-display font-bold text-base text-[#0F172A]">
                Request hostel pickup
              </h2>
              <p className="text-xs text-[#475569]">
                Standard hostel collection window: 8:00 PM – 10:00 PM on pickup days
              </p>
            </div>
          </div>

          <form onSubmit={handleRequestPickup} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#475569] mb-1.5">
                Number of clothes in bag
              </label>
              <input
                type="number"
                min={1}
                max={200}
                required
                value={clothesCount}
                onChange={(e) => setClothesCount(e.target.value)}
                placeholder="e.g. 12"
                className="input-field"
              />
              {clothesCount && Number(clothesCount) > 0 && (
                <p className="text-xs text-[#475569] mt-1">
                  Estimated weight: ~{(Number(clothesCount) * 0.25).toFixed(1)} kg
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={submitting || editingProfile}
              className="btn-primary w-full py-3"
            >
              <FaPaperPlane size={12} />
              <span>{submitting ? 'Submitting...' : 'Submit pickup request'}</span>
            </button>
          </form>
        </section>
      </div>

      {/* Hostel Order List */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-bold text-[#0F172A]">My hostel pickups</h2>
          <div className="inline-flex bg-white p-1 rounded-xl border border-[#E2E8F0]">
            <button
              type="button"
              onClick={() => setTab('active')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold ${
                tab === 'active' ? 'bg-brand text-white' : 'text-[#475569]'
              }`}
            >
              Active ({activeOrders.length})
            </button>
            <button
              type="button"
              onClick={() => setTab('past')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold ${
                tab === 'past' ? 'bg-brand text-white' : 'text-[#475569]'
              }`}
            >
              Completed ({pastOrders.length})
            </button>
          </div>
        </div>

        {loadingOrders ? (
          <div className="space-y-3 animate-pulse">
            {[1, 2].map((n) => (
              <div key={n} className="h-24 bg-white rounded-2xl border border-[#E2E8F0]" />
            ))}
          </div>
        ) : displayedOrders.length === 0 ? (
          <div className="bg-white rounded-2xl border border-[#E2E8F0] p-8 text-center">
            <p className="text-sm font-semibold text-[#0F172A]">No hostel orders in this tab</p>
            <p className="text-xs text-[#475569] mt-1">
              Submit a pickup request above and track its status live here.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {displayedOrders.map((order) => {
              const norm = normalizeHostelStatus(order.status);
              return (
                <div
                  key={order.id}
                  className="bg-white rounded-2xl border border-[#E2E8F0] shadow-soft p-5 flex flex-wrap items-center justify-between gap-4"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-sm text-[#0F172A]">
                        {order.hostel || selectedHostel} • Room {order.room || roomNumber}
                      </span>
                    </div>
                    <p className="text-xs text-[#475569] mt-1 flex items-center gap-3">
                      <span>{order.clothes || order.clothesCount || '—'} clothes</span>
                      {order.weight && <span>• {order.weight} kg</span>}
                      {order.createdAt?.toDate && (
                        <span className="inline-flex items-center gap-1">
                          <FaClock size={10} />
                          {order.createdAt.toDate().toLocaleDateString('en-IN', {
                            day: 'numeric',
                            month: 'short',
                          })}
                        </span>
                      )}
                    </p>
                  </div>

                  <span
                    className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full border ${
                      norm === 'completed'
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : norm === 'cancelled'
                        ? 'bg-red-50 text-red-700 border-red-200'
                        : 'bg-brand-light text-brand border-brand/20'
                    }`}
                  >
                    {norm === 'completed' && <FaCheckCircle size={11} />}
                    <span>{hostelStatusLabel(order.status)}</span>
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <ConfirmModal
        open={limitConfirmOpen}
        title="Monthly free limit notice"
        description={`You have ~${remainingKg} kg of free monthly quota left. This batch is estimated at ~${(
          Number(clothesCount || 0) * 0.25
        ).toFixed(1)} kg—any weight over 10 kg will be billed at standard extra-kg rates. Proceed?`}
        confirmLabel="Submit pickup"
        variant="primary"
        loading={submitting}
        onConfirm={executePickupSubmit}
        onCancel={() => setLimitConfirmOpen(false)}
      />
    </div>
  );
};

export default HostelOrdersPage;
