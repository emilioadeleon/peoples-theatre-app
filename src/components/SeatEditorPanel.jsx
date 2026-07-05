import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabaseClient';

export default function SeatEditorPanel({ seatId, seat, userId, onClose, onSaved }) {
  const [price, setPrice] = useState('');
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setPrice(seat?.price != null ? String(seat.price) : '');
    setName(seat?.purchaser_name || '');
    setContact(seat?.purchaser_contact || '');
    setError('');
  }, [seatId, seat]);

  if (!seatId) return null;

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    setError('');
    const { data, error } = await supabase
      .from('seats')
      .update({
        price: price === '' ? null : Number(price),
        purchaser_name: name || null,
        purchaser_contact: contact || null,
        status: name ? 'sold' : 'available',
        updated_by: userId,
      })
      .eq('id', seatId)
      .select()
      .single();
    setSaving(false);
    if (error) {
      setError(error.message);
      return;
    }
    onSaved(data);
  }

  async function handleClearSeat() {
    setSaving(true);
    const { data, error } = await supabase
      .from('seats')
      .update({
        price: null,
        purchaser_name: null,
        purchaser_contact: null,
        status: 'available',
        checked_in: false,
        checked_in_at: null,
        checked_in_by: null,
        updated_by: userId,
      })
      .eq('id', seatId)
      .select()
      .single();
    setSaving(false);
    if (error) {
      setError(error.message);
      return;
    }
    onSaved(data);
  }

  async function handleUndoCheckIn() {
    setSaving(true);
    setError('');
    const { data, error } = await supabase
      .from('seats')
      .update({
        checked_in: false,
        checked_in_at: null,
        checked_in_by: null,
        updated_by: userId,
      })
      .eq('id', seatId)
      .select()
      .single();
    setSaving(false);
    if (error) {
      setError(error.message);
      return;
    }
    onSaved(data);
  }

  return (
    <div className="editor-overlay" onClick={onClose}>
      <div className="editor-panel" onClick={(e) => e.stopPropagation()}>
        <h2>Seat {seatId}</h2>
        <form onSubmit={handleSave}>
          <label>
            Price ($)
            <input
              type="number"
              step="0.01"
              min="0"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="e.g. 45.00"
            />
          </label>
          <label>
            Purchaser name
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Jane Smith"
            />
          </label>
          <label>
            Purchaser contact (phone or email)
            <input
              type="text"
              value={contact}
              onChange={(e) => setContact(e.target.value)}
              placeholder="optional"
            />
          </label>
          {seat?.checked_in && (
            <p className="hint">
              This seat is currently marked checked-in ({new Date(seat.checked_in_at).toLocaleString()}).
            </p>
          )}
          {error && <p className="error-text">{error}</p>}
          <div className="editor-actions">
            <button type="submit" disabled={saving}>
              {saving ? 'Saving…' : 'Save'}
            </button>
            {seat?.checked_in && (
              <button type="button" className="secondary" onClick={handleUndoCheckIn} disabled={saving}>
                Undo check-in
              </button>
            )}
            <button type="button" className="secondary" onClick={handleClearSeat} disabled={saving}>
              Clear seat
            </button>
            <button type="button" className="secondary" onClick={onClose}>
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
