import { useMemo, useState } from 'react';
import { buildAllSeats } from '../data/seatLayout';

const STATUS_RANK = { available: 0, on_hold: 1, sold: 2 };

const SORTERS = {
  seat: (a, b) => (a.row === b.row ? a.number - b.number : a.row.localeCompare(b.row)),
  price: (a, b) => (a.price ?? -1) - (b.price ?? -1),
  purchaser: (a, b) => (a.purchaser_name || '').localeCompare(b.purchaser_name || ''),
  status: (a, b) => {
    const ra = (a.checked_in ? 3 : STATUS_RANK[a.status]) ?? 0;
    const rb = (b.checked_in ? 3 : STATUS_RANK[b.status]) ?? 0;
    return ra - rb;
  },
};

export default function SeatTable({ seatsById, onSeatClick }) {
  const [floorFilter, setFloorFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [sortKey, setSortKey] = useState('seat');
  const [sortDir, setSortDir] = useState('asc');

  const rows = useMemo(() => {
    const canonical = buildAllSeats();
    return canonical.map((s) => {
      const dbSeat = seatsById[s.id];
      return {
        id: s.id,
        floor: s.floor,
        row: s.row,
        number: s.number,
        price: dbSeat?.price ?? null,
        purchaser_name: dbSeat?.purchaser_name ?? null,
        seller: dbSeat?.seller ?? null,
        status: dbSeat?.status ?? 'available',
        checked_in: dbSeat?.checked_in ?? false,
        checked_in_at: dbSeat?.checked_in_at ?? null,
      };
    });
  }, [seatsById]);

  const filtered = useMemo(() => {
    let list = rows;
    if (floorFilter !== 'all') list = list.filter((r) => r.floor === floorFilter);
    if (statusFilter === 'available') list = list.filter((r) => r.status === 'available');
    if (statusFilter === 'on_hold') list = list.filter((r) => r.status === 'on_hold');
    if (statusFilter === 'sold') list = list.filter((r) => r.status === 'sold' && !r.checked_in);
    if (statusFilter === 'checked_in') list = list.filter((r) => r.checked_in);
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      list = list.filter(
        (r) =>
          r.id.toLowerCase().includes(q) ||
          (r.purchaser_name || '').toLowerCase().includes(q) ||
          (r.seller || '').toLowerCase().includes(q)
      );
    }
    const sorted = [...list].sort(SORTERS[sortKey]);
    if (sortDir === 'desc') sorted.reverse();
    return sorted;
  }, [rows, floorFilter, statusFilter, search, sortKey, sortDir]);

  function toggleSort(key) {
    if (sortKey === key) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir('asc');
    }
  }

  const soldCount = rows.filter((r) => r.status === 'sold').length;
  const onHoldCount = rows.filter((r) => r.status === 'on_hold').length;
  const checkedInCount = rows.filter((r) => r.checked_in).length;

  function statusLabel(r) {
    if (r.checked_in) return 'Checked in';
    if (r.status === 'on_hold') return 'On hold';
    if (r.status === 'sold') return 'Sold';
    return 'Available';
  }

  function statusClass(r) {
    if (r.checked_in) return 'checked-in';
    return r.status;
  }

  return (
    <div className="seat-table-wrap">
      <div className="table-toolbar">
        <select value={floorFilter} onChange={(e) => setFloorFilter(e.target.value)}>
          <option value="all">All floors</option>
          <option value="ground">Ground floor</option>
          <option value="mezzanine">Mezzanine</option>
        </select>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="all">All statuses</option>
          <option value="available">Available</option>
          <option value="on_hold">On hold</option>
          <option value="sold">Sold, not checked in</option>
          <option value="checked_in">Checked in</option>
        </select>
        <input
          type="text"
          placeholder="Search seat, purchaser, or seller…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <span className="table-stats">
          {rows.length} seats &nbsp;·&nbsp; {onHoldCount} on hold &nbsp;·&nbsp; {soldCount} sold &nbsp;·&nbsp;{' '}
          {checkedInCount} checked in
        </span>
      </div>

      <div className="table-scroll">
        <table className="seat-table">
          <thead>
            <tr>
              <th onClick={() => toggleSort('seat')} className="sortable">Seat</th>
              <th>Floor</th>
              <th onClick={() => toggleSort('price')} className="sortable">Price</th>
              <th onClick={() => toggleSort('purchaser')} className="sortable">Purchaser</th>
              <th>Seller</th>
              <th onClick={() => toggleSort('status')} className="sortable">Status</th>
              <th>Checked in at</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((r) => (
              <tr key={r.id} onClick={() => onSeatClick(r.id)} className="clickable-row">
                <td>{r.id}</td>
                <td>{r.floor === 'ground' ? 'Ground' : 'Mezzanine'}</td>
                <td>{r.price != null ? `$${Number(r.price).toFixed(2)}` : '—'}</td>
                <td>{r.purchaser_name || '—'}</td>
                <td>{r.seller || '—'}</td>
                <td>
                  <span className={`status-pill ${statusClass(r)}`}>{statusLabel(r)}</span>
                </td>
                <td>{r.checked_in_at ? new Date(r.checked_in_at).toLocaleString() : '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && <p className="hint" style={{ padding: 16 }}>No seats match these filters.</p>}
      </div>
    </div>
  );
}
