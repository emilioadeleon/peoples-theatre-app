import { useRef, useState } from 'react';
import { supabase } from '../lib/supabaseClient';

export default function CheckInPanel({ seatsById, userId, onCheckedIn }) {
  const [input, setInput] = useState('');
  const [feedback, setFeedback] = useState(null); // { type: 'ok'|'warn'|'error', text }
  const inputRef = useRef(null);

  async function handleSubmit(e) {
    e.preventDefault();
    const seatId = input.trim().toUpperCase();
    if (!seatId) return;

    const seat = seatsById[seatId];
    if (!seat) {
      setFeedback({ type: 'error', text: `Seat "${seatId}" not found.` });
      setInput('');
      inputRef.current?.focus();
      return;
    }
    if (seat.status !== 'sold') {
      const reason = seat.status === 'on_hold' ? 'is on hold, not sold' : 'has no ticket sold';
      setFeedback({ type: 'error', text: `Seat ${seatId} ${reason} — cannot check in.` });
      setInput('');
      inputRef.current?.focus();
      return;
    }
    if (seat.checked_in) {
      setFeedback({
        type: 'warn',
        text: `Seat ${seatId} was already checked in at ${new Date(seat.checked_in_at).toLocaleTimeString()} (${seat.purchaser_name || 'no name'}).`,
      });
      setInput('');
      inputRef.current?.focus();
      return;
    }

    const { data, error } = await supabase
      .from('seats')
      .update({ checked_in: true, checked_in_at: new Date().toISOString(), checked_in_by: userId })
      .eq('id', seatId)
      .select()
      .single();

    if (error) {
      setFeedback({ type: 'error', text: error.message });
    } else {
      onCheckedIn?.(data);
      setFeedback({ type: 'ok', text: `Seat ${seatId} checked in — ${seat.purchaser_name || 'ticket holder'}.` });
    }
    setInput('');
    inputRef.current?.focus();
  }

  return (
    <div className="checkin-panel">
      <form onSubmit={handleSubmit}>
        <input
          ref={inputRef}
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type seat number (e.g. G14) and press Enter"
          autoFocus
        />
        <button type="submit">Check In</button>
      </form>
      {feedback && <p className={`checkin-feedback ${feedback.type}`}>{feedback.text}</p>}
    </div>
  );
}
