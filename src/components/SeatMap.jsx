import { useMemo, useState } from 'react';
import { buildGroundFloorLayout, buildMezzanineLayout, SEAT_MAP_VIEWBOX } from '../data/seatLayout';

const SEAT_SIZE = 11;

function statusColor(seat) {
  if (seat.checked_in) return 'var(--seat-checked-in)';
  if (seat.status === 'sold') return 'var(--seat-sold)';
  if (seat.status === 'on_hold') return 'var(--seat-hold)';
  return 'var(--seat-available)';
}

export default function SeatMap({ floor, seatsById, onSeatClick }) {
  const layout = useMemo(
    () => (floor === 'ground' ? buildGroundFloorLayout() : buildMezzanineLayout()),
    [floor]
  );

  const [hovered, setHovered] = useState(null); // { seat, x, y } in screen px
  const { width, height } = SEAT_MAP_VIEWBOX;

  return (
    <div className="seatmap-wrap">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="seatmap-svg"
        onMouseLeave={() => setHovered(null)}
      >
        <text x={width / 2} y={24} textAnchor="middle" className="stage-label">
          STAGE
        </text>
        <rect x={width / 2 - 140} y={2} width={280} height={20} className="stage-rect" />

        {/* Aisle divisions that run through multiple consecutive rows — drawn as one solid line */}
        {layout.aisleThreads.map((points, i) => (
          <polyline
            key={`aisle-thread-${i}`}
            points={points.map((p) => `${p.x},${p.y}`).join(' ')}
            className="aisle-line"
          />
        ))}

        {/* A single-row gap that doesn't continue into the next row — short tick, not a false through-line */}
        {layout.aisleTicks.map((p, i) => (
          <line
            key={`aisle-tick-${i}`}
            x1={p.x}
            y1={p.y - 9}
            x2={p.x}
            y2={p.y + 9}
            className="aisle-tick"
          />
        ))}

        {/* Row letters at both ends of each row */}
        {layout.rowLabels.map((label, i) => (
          <text
            key={`label-${label.row}-${label.side}-${i}`}
            x={label.x}
            y={label.y + 4}
            textAnchor="middle"
            className="row-label"
          >
            {label.row}
          </text>
        ))}

        {layout.seats.map((pos) => {
          const seat = seatsById[pos.id] || { id: pos.id, status: 'available', checked_in: false };
          return (
            <rect
              key={pos.id}
              x={pos.x - SEAT_SIZE / 2}
              y={pos.y - SEAT_SIZE / 2}
              width={SEAT_SIZE}
              height={SEAT_SIZE}
              rx={2.5}
              className="seat-rect"
              fill={statusColor(seat)}
              onMouseEnter={(e) => {
                const rect = e.currentTarget.ownerSVGElement.getBoundingClientRect();
                setHovered({
                  seat,
                  pos,
                  screenX: rect.left + (pos.x / width) * rect.width,
                  screenY: rect.top + (pos.y / height) * rect.height,
                });
              }}
              onClick={() => onSeatClick(pos.id)}
            />
          );
        })}
      </svg>

      {hovered && (
        <div
          className="seat-tooltip"
          style={{ left: hovered.screenX + 14, top: hovered.screenY - 10 }}
        >
          <div className="tooltip-seat-id">{hovered.seat.id}</div>
          <div>
            Status:{' '}
            <strong>
              {hovered.seat.checked_in
                ? 'Checked in'
                : hovered.seat.status === 'on_hold'
                ? 'On hold'
                : hovered.seat.status === 'sold'
                ? 'Sold'
                : 'Available'}
            </strong>
          </div>
          {hovered.seat.price != null && <div>Price: ${Number(hovered.seat.price).toFixed(2)}</div>}
          {hovered.seat.purchaser_name && <div>Purchaser: {hovered.seat.purchaser_name}</div>}
          {hovered.seat.checked_in_at && (
            <div>Checked in: {new Date(hovered.seat.checked_in_at).toLocaleTimeString()}</div>
          )}
        </div>
      )}

      <div className="legend">
        <span><i className="dot" style={{ background: 'var(--seat-available)' }} /> Available</span>
        <span><i className="dot" style={{ background: 'var(--seat-hold)' }} /> On hold</span>
        <span><i className="dot" style={{ background: 'var(--seat-sold)' }} /> Sold</span>
        <span><i className="dot" style={{ background: 'var(--seat-checked-in)' }} /> Checked in</span>
        <span><i className="dot aisle-dot" /> Aisle</span>
      </div>
    </div>
  );
}
