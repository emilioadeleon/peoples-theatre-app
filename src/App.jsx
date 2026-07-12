import { useEffect, useState } from 'react';
import { supabase } from './lib/supabaseClient';
import Login from './components/Login';
import SeatMap from './components/SeatMap';
import SeatTable from './components/SeatTable';
import SeatEditorPanel from './components/SeatEditorPanel';
import CheckInPanel from './components/CheckInPanel';
import './styles.css';

export default function App() {
  const [session, setSession] = useState(undefined); // undefined = loading, null = logged out
  const [profile, setProfile] = useState(null);
  const [floor, setFloor] = useState('ground');
  const [view, setView] = useState('map'); // 'map' | 'table'
  const [seatsById, setSeatsById] = useState({});
  const [selectedSeatId, setSelectedSeatId] = useState(null);
  const [loadError, setLoadError] = useState('');

  // --- Auth session ---
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session ?? null));
    const { data: sub } = supabase.auth.onAuthStateChange((_event, s) => setSession(s));
    return () => sub.subscription.unsubscribe();
  }, []);

  // --- Staff profile (name/role) ---
  useEffect(() => {
    if (!session) return;
    supabase
      .from('staff_profiles')
      .select('full_name, role')
      .eq('id', session.user.id)
      .maybeSingle()
      .then(({ data }) => setProfile(data));
  }, [session]);

  // --- Load all seats + subscribe to realtime changes ---
  useEffect(() => {
    if (!session) return;

    let active = true;
    supabase
      .from('seats')
      .select('*')
      .then(({ data, error }) => {
        if (!active) return;
        if (error) {
          setLoadError(error.message);
          return;
        }
        const byId = {};
        data.forEach((s) => (byId[s.id] = s));
        setSeatsById(byId);
      });

    const channel = supabase
      .channel('seats-changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'seats' },
        (payload) => {
          setSeatsById((prev) => ({ ...prev, [payload.new.id]: payload.new }));
        }
      )
      .subscribe();

    return () => {
      active = false;
      supabase.removeChannel(channel);
    };
  }, [session]);

  if (session === undefined) return <div className="loading-screen">Loading…</div>;
  if (!session) return <Login />;

  function applySeatUpdate(updatedSeat) {
    if (!updatedSeat || !updatedSeat.id) {
      // eslint-disable-next-line no-console
      console.error('applySeatUpdate called without a valid seat row:', updatedSeat);
      setLoadError('Save may not have applied — check console (F12) for details.');
      return;
    }
    setSeatsById((prev) => ({ ...prev, [updatedSeat.id]: updatedSeat }));
  }

  const seatCountForFloor = Object.values(seatsById).filter((s) => s.floor === floor);
  const soldCount = seatCountForFloor.filter((s) => s.status === 'sold').length;
  const onHoldCount = seatCountForFloor.filter((s) => s.status === 'on_hold').length;
  const checkedInCount = seatCountForFloor.filter((s) => s.checked_in).length;

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <header className="app-header">
          <h1>People's Theatre</h1>
          <p className="subtitle">Seat &amp; Gate Console</p>
          <p className="subtitle signed-in-as">
            {profile?.full_name ? `Signed in as ${profile.full_name}` : session.user.email}
          </p>
          <button className="secondary" onClick={() => supabase.auth.signOut()}>
            Sign Out
          </button>
        </header>

        <div className="sidebar-section">
          <div className="floor-toggle stacked">
            <button className={view === 'map' ? 'active' : ''} onClick={() => setView('map')}>
              Seat Map
            </button>
            <button className={view === 'table' ? 'active' : ''} onClick={() => setView('table')}>
              All Seats Table
            </button>
          </div>
        </div>

        {view === 'map' && (
          <div className="sidebar-section">
            <div className="floor-toggle stacked">
              <button className={floor === 'ground' ? 'active' : ''} onClick={() => setFloor('ground')}>
                Ground Floor
              </button>
              <button className={floor === 'mezzanine' ? 'active' : ''} onClick={() => setFloor('mezzanine')}>
                Mezzanine
              </button>
            </div>
          </div>
        )}

        <div className="sidebar-section stats-block">
          <div>Total: <strong>{seatCountForFloor.length}</strong></div>
          <div>On hold: <strong>{onHoldCount}</strong></div>
          <div>Sold: <strong>{soldCount}</strong></div>
          <div>Checked in: <strong>{checkedInCount}</strong></div>
        </div>

        <div className="sidebar-section">
          <CheckInPanel seatsById={seatsById} userId={session.user.id} onCheckedIn={applySeatUpdate} />
        </div>

        {loadError && <p className="error-text">Error loading seats: {loadError}</p>}
      </aside>

      <main className="main-content">
        {view === 'map' ? (
          <SeatMap floor={floor} seatsById={seatsById} onSeatClick={setSelectedSeatId} />
        ) : (
          <SeatTable seatsById={seatsById} onSeatClick={setSelectedSeatId} />
        )}
      </main>

      <SeatEditorPanel
        seatId={selectedSeatId}
        seat={selectedSeatId ? seatsById[selectedSeatId] : null}
        userId={session.user.id}
        onClose={() => setSelectedSeatId(null)}
        onSaved={(updatedSeat) => {
          applySeatUpdate(updatedSeat);
          setSelectedSeatId(null);
        }}
      />
    </div>
  );
}
