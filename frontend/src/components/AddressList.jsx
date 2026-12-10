import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';
import {
  FaMapMarkerAlt,
  FaPlus,
  FaTrash,
  FaCheck,
  FaEdit,
  FaStar,
  FaCrosshairs,
  FaHome,
  FaBriefcase,
  FaTimes,
} from 'react-icons/fa';
import {
  subscribeToUserAddresses,
  saveUserAddress,
  updateUserAddress,
  deleteUserAddress,
  setDefaultUserAddress,
} from '../services/addressService';
import {
  PUNE_AREA_COORDS,
  isServiceablePunePincode,
  isCoordsInPune,
  extractAreaFromText,
} from '../utils/puneServiceability';
import ConfirmModal from './common/ConfirmModal';

const ADDRESS_TYPES = [
  { id: 'Home', label: 'Home', icon: FaHome },
  { id: 'Work', label: 'Work', icon: FaBriefcase },
  { id: 'Other', label: 'Other', icon: FaMapMarkerAlt },
];

const PUNE_AREAS = Object.keys(PUNE_AREA_COORDS);

const EMPTY_FORM = {
  addressType: 'Home',
  address: '',
  landmark: '',
  area: 'Kothrud',
  pincode: '411038',
  phoneNumber: '',
  isDefault: false,
  latitude: null,
  longitude: null,
  usedGps: false,
};

const AddressList = ({
  onSelectAddress,
  selectedAddressId = null,
  onClose = null,
  selectable = true,
}) => {
  const { currentUser } = useAuth();
  const [addresses, setAddresses] = useState([]);
  const [loadingList, setLoadingList] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [locating, setLocating] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [formError, setFormError] = useState('');

  const [formData, setFormData] = useState({
    ...EMPTY_FORM,
    phoneNumber: currentUser?.mobile || '',
  });

  useEffect(() => {
    if (!currentUser?.uid) {
      setLoadingList(false);
      return;
    }
    const unsub = subscribeToUserAddresses(
      currentUser.uid,
      (list) => {
        setAddresses(list);
        setLoadingList(false);
      },
      () => {
        setLoadingList(false);
      }
    );
    return () => unsub();
  }, [currentUser?.uid]);

  const openAddForm = () => {
    setEditingId(null);
    setFormError('');
    setFormData({
      ...EMPTY_FORM,
      phoneNumber: currentUser?.mobile || '',
      isDefault: addresses.length === 0,
    });
    setShowForm(true);
  };

  const openEditForm = (addr, e) => {
    e?.stopPropagation();
    setEditingId(addr.id);
    setFormError('');
    setFormData({
      addressType: addr.addressType || 'Home',
      address: addr.address || '',
      landmark: addr.landmark || '',
      area: PUNE_AREAS.includes(addr.area) ? addr.area : 'Kothrud',
      pincode: addr.pincode || '411038',
      phoneNumber: addr.phoneNumber || currentUser?.mobile || '',
      isDefault: Boolean(addr.isDefault),
      latitude: addr.location?.latitude ?? null,
      longitude: addr.location?.longitude ?? null,
      usedGps: false,
    });
    setShowForm(true);
  };

  const handleAreaChange = (newArea) => {
    const preset = PUNE_AREA_COORDS[newArea];
    setFormData((prev) => ({
      ...prev,
      area: newArea,
      pincode: preset?.pincode || prev.pincode,
      latitude: preset?.latitude ?? prev.latitude,
      longitude: preset?.longitude ?? prev.longitude,
      usedGps: false,
    }));
  };

  const handleUseCurrentLocation = () => {
    if (!navigator.geolocation) {
      toast.error('Location access is not supported by this browser.');
      return;
    }
    setLocating(true);
    setFormError('');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        if (!isCoordsInPune(latitude, longitude)) {
          setFormError(
            'Your current GPS location appears to be outside Pune. You can still enter a serviceable Pune (411xxx) pickup address manually.'
          );
          setLocating(false);
          return;
        }
        // Pick closest Pune area for convenience
        let closestArea = formData.area;
        let minDist = Infinity;
        for (const [name, c] of Object.entries(PUNE_AREA_COORDS)) {
          const d = Math.hypot(c.latitude - latitude, c.longitude - longitude);
          if (d < minDist) {
            minDist = d;
            closestArea = name;
          }
        }
        const preset = PUNE_AREA_COORDS[closestArea];
        setFormData((prev) => ({
          ...prev,
          area: closestArea,
          pincode: preset?.pincode || prev.pincode,
          latitude,
          longitude,
          usedGps: true,
        }));
        toast.success(`Pinned location near ${closestArea}, Pune`);
        setLocating(false);
      },
      () => {
        toast.error('Could not detect your location. Please pick your Pune area and pincode manually.');
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!currentUser?.uid) return;
    setFormError('');

    const pin = String(formData.pincode || '').trim();
    if (!isServiceablePunePincode(pin)) {
      setFormError('Not available in this pincode yet. Pick one of our active Pune areas from the dropdown above.');
      return;
    }

    const detectedArea = formData.area || extractAreaFromText(formData.address) || 'Pune';
    setSaving(true);
    try {
      if (editingId) {
        await updateUserAddress(currentUser.uid, editingId, {
          ...formData,
          area: detectedArea,
          pincode: pin,
        });
        toast.success('Address updated');
      } else {
        const saved = await saveUserAddress(
          currentUser.uid,
          { ...formData, area: detectedArea, pincode: pin },
          addresses.length
        );
        toast.success('Address saved');
        if (selectable && onSelectAddress) {
          onSelectAddress(saved);
        }
      }
      setShowForm(false);
      setEditingId(null);
    } catch (err) {
      setFormError(err?.message || 'Could not save address. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget || !currentUser?.uid) return;
    setDeleting(true);
    try {
      await deleteUserAddress(currentUser.uid, deleteTarget.id, deleteTarget.isDefault);
      if (selectedAddressId === deleteTarget.id && onSelectAddress) {
        onSelectAddress(null);
      }
      toast.success('Address deleted');
      setDeleteTarget(null);
    } catch (err) {
      toast.error(err?.message || 'Could not delete address');
    } finally {
      setDeleting(false);
    }
  };

  const handleSetDefault = async (addr, e) => {
    e.stopPropagation();
    if (!currentUser?.uid || addr.isDefault) return;
    try {
      await setDefaultUserAddress(currentUser.uid, addr.id, addr.address);
      toast.success('Default address updated');
    } catch {
      toast.error('Could not update default address');
    }
  };

  const pinValid = isServiceablePunePincode(formData.pincode);

  return (
    <div className="bg-white w-full flex flex-col">
      {onClose && (
        <div className="px-5 py-4 border-b border-[#E2E8F0] flex items-center justify-between bg-[#F8FAFC]">
          <div>
            <h3 className="font-display font-bold text-base text-[#0F172A]">
              {showForm ? (editingId ? 'Edit address' : 'Add pickup address') : 'Saved addresses'}
            </h3>
            <p className="text-xs text-[#475569]">Serviceable across Pune (411xxx)</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="p-2 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-200/60 transition-colors"
          >
            <FaTimes size={14} />
          </button>
        </div>
      )}

      <div className={onClose ? 'p-5 overflow-y-auto flex-1' : ''}>
        {!showForm ? (
          <div className="space-y-3">
            {loadingList ? (
              <div className="space-y-3 animate-pulse">
                {[1, 2].map((n) => (
                  <div key={n} className="h-24 rounded-xl bg-slate-100" />
                ))}
              </div>
            ) : addresses.length === 0 ? (
              <div className="text-center py-8 px-4 rounded-2xl bg-[#F8FAFC] border border-dashed border-[#E2E8F0]">
                <div className="w-12 h-12 rounded-xl bg-white border border-[#E2E8F0] flex items-center justify-center mx-auto mb-3 text-slate-400">
                  <FaMapMarkerAlt size={18} />
                </div>
                <p className="text-sm font-semibold text-[#0F172A]">No saved addresses yet</p>
                <p className="text-xs text-[#475569] mt-1">
                  Add a Pune pickup address to schedule orders faster.
                </p>
              </div>
            ) : (
              addresses.map((addr) => {
                const isSelected = selectable && selectedAddressId === addr.id;
                return (
                  <div
                    key={addr.id}
                    onClick={() => selectable && onSelectAddress?.(addr)}
                    className={`rounded-xl border p-4 transition-all ${
                      selectable ? 'cursor-pointer' : ''
                    } ${
                      isSelected
                        ? 'border-brand bg-brand-light/40 ring-2 ring-brand/15'
                        : 'border-[#E2E8F0] bg-white hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3 min-w-0">
                        <div
                          className={`mt-0.5 w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                            isSelected ? 'bg-brand text-white' : 'bg-slate-100 text-[#475569]'
                          }`}
                        >
                          <FaMapMarkerAlt size={13} />
                        </div>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-semibold text-sm text-[#0F172A]">
                              {addr.addressType}
                            </span>
                            {addr.isDefault && (
                              <span className="text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 px-2 py-0.5 rounded-full">
                                Default
                              </span>
                            )}
                            {addr.pincode && (
                              <span className="text-[11px] font-medium text-[#475569] bg-slate-100 px-2 py-0.5 rounded-full">
                                {addr.pincode}
                              </span>
                            )}
                          </div>
                          <p className="text-sm text-[#475569] mt-1 leading-snug">{addr.address}</p>
                          {(addr.landmark || addr.area) && (
                            <p className="text-xs text-slate-500 mt-1">
                              {[addr.landmark ? `Near ${addr.landmark}` : '', addr.area, 'Pune']
                                .filter(Boolean)
                                .join(' • ')}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        {isSelected && (
                          <span className="w-6 h-6 rounded-full bg-brand text-white flex items-center justify-center mr-1">
                            <FaCheck size={10} />
                          </span>
                        )}
                        {!addr.isDefault && (
                          <button
                            type="button"
                            onClick={(e) => handleSetDefault(addr, e)}
                            title="Set as default"
                            className="p-2 rounded-lg text-slate-400 hover:text-amber-600 hover:bg-amber-50 transition-colors"
                          >
                            <FaStar size={12} />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={(e) => openEditForm(addr, e)}
                          title="Edit address"
                          className="p-2 rounded-lg text-slate-400 hover:text-brand hover:bg-brand-light transition-colors"
                        >
                          <FaEdit size={12} />
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setDeleteTarget(addr);
                          }}
                          title="Delete address"
                          className="p-2 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                        >
                          <FaTrash size={12} />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })
            )}

            <button
              type="button"
              onClick={openAddForm}
              className="w-full py-3 rounded-xl border border-dashed border-brand/40 bg-brand-light/30 text-brand font-semibold text-sm flex items-center justify-center gap-2 hover:bg-brand-light transition-colors"
            >
              <FaPlus size={12} />
              <span>Add new Pune address</span>
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={() => {
                  setShowForm(false);
                  setEditingId(null);
                  setFormError('');
                }}
                className="text-xs font-semibold text-[#475569] hover:text-[#0F172A]"
              >
                &larr; Back to saved addresses
              </button>

              <button
                type="button"
                onClick={handleUseCurrentLocation}
                disabled={locating}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand bg-brand-light px-3 py-1.5 rounded-lg hover:bg-brand hover:text-white transition-colors disabled:opacity-60"
              >
                <FaCrosshairs size={11} />
                <span>{locating ? 'Detecting...' : 'Use GPS location'}</span>
              </button>
            </div>

            {formError && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-medium text-red-700">
                {formError}
              </div>
            )}

            {/* Address Type */}
            <div>
              <label className="block text-xs font-semibold text-[#475569] mb-1.5">Save as</label>
              <div className="grid grid-cols-3 gap-2">
                {ADDRESS_TYPES.map((t) => {
                  const Icon = t.icon;
                  const active = formData.addressType === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setFormData((p) => ({ ...p, addressType: t.id }))}
                      className={`py-2 px-3 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${
                        active
                          ? 'bg-brand text-white border-brand'
                          : 'bg-white text-[#475569] border-[#E2E8F0] hover:bg-slate-50'
                      }`}
                    >
                      <Icon size={11} />
                      <span>{t.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Area & Pincode */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#475569] mb-1.5">
                  Pune locality
                </label>
                <select
                  value={formData.area}
                  onChange={(e) => handleAreaChange(e.target.value)}
                  className="input-field"
                >
                  {PUNE_AREAS.map((area) => (
                    <option key={area} value={area}>
                      {area}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#475569] mb-1.5">
                  Pincode (Pune 411xxx)
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  required
                  value={formData.pincode}
                  onChange={(e) =>
                    setFormData((p) => ({
                      ...p,
                      pincode: e.target.value.replace(/\D/g, '').slice(0, 6),
                    }))
                  }
                  placeholder="411038"
                  className="input-field"
                />
                {formData.pincode.length === 6 && (
                  <p
                    className={`text-[11px] mt-1 font-medium ${
                      pinValid ? 'text-emerald-600' : 'text-amber-700'
                    }`}
                  >
                    {pinValid
                      ? 'Pickup available in this area'
                      : 'Not available in this area yet — try a nearby Pune locality above'}
                  </p>
                )}
              </div>
            </div>

            {/* Full address */}
            <div>
              <label className="block text-xs font-semibold text-[#475569] mb-1.5">
                Flat / house no., building & street
              </label>
              <textarea
                rows={2}
                required
                value={formData.address}
                onChange={(e) => setFormData((p) => ({ ...p, address: e.target.value }))}
                placeholder="e.g. Flat 402, Emerald Residency, Paud Road"
                className="input-field"
              />
            </div>

            {/* Landmark */}
            <div>
              <label className="block text-xs font-semibold text-[#475569] mb-1.5">
                Landmark (optional)
              </label>
              <input
                type="text"
                value={formData.landmark}
                onChange={(e) => setFormData((p) => ({ ...p, landmark: e.target.value }))}
                placeholder="e.g. Near MIT College Gate"
                className="input-field"
              />
            </div>

            {/* Default checkbox */}
            <label className="flex items-center gap-2.5 text-xs font-medium text-[#475569] cursor-pointer">
              <input
                type="checkbox"
                checked={formData.isDefault}
                onChange={(e) => setFormData((p) => ({ ...p, isDefault: e.target.checked }))}
                className="rounded border-slate-300 text-brand focus:ring-brand"
              />
              <span>Set as default pickup address</span>
            </label>

            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  setShowForm(false);
                  setEditingId(null);
                }}
                className="btn-secondary flex-1"
              >
                Cancel
              </button>
              <button type="submit" disabled={saving || !pinValid} className="btn-primary flex-1">
                {saving ? 'Saving...' : editingId ? 'Update address' : 'Save address'}
              </button>
            </div>
          </form>
        )}
      </div>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete this address?"
        description={
          deleteTarget
            ? `Remove "${deleteTarget.addressType} — ${deleteTarget.address}" from your saved addresses?`
            : ''
        }
        confirmLabel="Delete"
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};

export default AddressList;
