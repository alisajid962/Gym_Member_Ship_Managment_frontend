import { Dumbbell, UserPlus } from 'lucide-react';

export function Navbar({ checkedInCount, capacity }) {
  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <a href="#overview" className="brand">
          <div className="brand-icon">
            <Dumbbell size={20} />
          </div>
          <div>
            <div className="brand-title">PulseCore Gym</div>
            <div className="brand-sub">Real-Time Membership Suite</div>
          </div>
        </a>

        <nav className="nav-links" aria-label="Main navigation">
          <a href="#overview" className="nav-link">Overview</a>
          <a href="#live-floor" className="nav-link">Live Floor</a>
          <a href="#plans" className="nav-link">Plans</a>
          <a href="#register" className="nav-link">Register & Fee</a>
          <a href="#directory" className="nav-link">Members</a>
          <a href="#classes" className="nav-link">Classes</a>
        </nav>

        <div className="nav-right">
          <div className="live-pill" data-testid="nav-live-occupancy">
            <span className="pulse-dot" />
            <span>{checkedInCount}/{capacity} On Floor</span>
          </div>
          <a href="#register" className="btn btn-primary btn-sm">
            <UserPlus size={15} />
            New Member
          </a>
        </div>
      </div>
    </header>
  );
}
