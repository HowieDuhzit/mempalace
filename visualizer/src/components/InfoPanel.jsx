function formatSelection(selected) {
  if (!selected) {
    return {
      title: "Nothing selected",
      subtitle: "Click a wing base or room tower to inspect it.",
      stats: [],
    };
  }

  if (selected.type === "room") {
    return {
      title: selected.data.name,
      subtitle: `Room inside ${selected.data.wing}`,
      stats: [
        ["Wing", selected.data.wing],
        ["Drawers", selected.data.drawerCount.toLocaleString()],
        ["Share of wing", `${selected.data.shareOfWing}%`],
      ],
    };
  }

  return {
    title: selected.data.name,
    subtitle: "Wing district",
    stats: [
      ["Rooms", selected.data.rooms.length.toLocaleString()],
      ["Drawers", selected.data.drawerCount.toLocaleString()],
      ["Largest room", selected.data.rooms[0]?.name || "n/a"],
    ],
  };
}

export default function InfoPanel({ snapshot, selected }) {
  const details = formatSelection(selected);

  return (
    <aside className="info-card">
      <div>
        <p className="eyebrow">Inspector</p>
        <h2>{details.title}</h2>
        <p className="muted">{details.subtitle}</p>
      </div>

      <div className="stats-list">
        {details.stats.map(([label, value]) => (
          <div className="stat-row" key={label}>
            <span>{label}</span>
            <strong>{value}</strong>
          </div>
        ))}
      </div>

      {snapshot ? (
        <>
          <div>
            <p className="eyebrow">Live Graph</p>
            <div className="stats-list">
              <div className="stat-row">
                <span>Animated tunnels</span>
                <strong>{snapshot.tunnels.length.toLocaleString()}</strong>
              </div>
              <div className="stat-row">
                <span>Densest wing</span>
                <strong>{snapshot.wings[0]?.name || "n/a"}</strong>
              </div>
            </div>
          </div>

          <div>
            <p className="eyebrow">Palace Totals</p>
            <div className="stats-list">
              <div className="stat-row">
                <span>Total drawers</span>
                <strong>{snapshot.status.totalDrawers.toLocaleString()}</strong>
              </div>
              <div className="stat-row">
                <span>Visible wings</span>
                <strong>{snapshot.wings.length}</strong>
              </div>
              <div className="stat-row">
                <span>Visible rooms</span>
                <strong>{snapshot.totalRooms.toLocaleString()}</strong>
              </div>
            </div>
          </div>

          <div>
            <p className="eyebrow">Top Wings</p>
            <div className="wing-list">
              {snapshot.wings.slice(0, 6).map((wing) => (
                <div className="wing-list-row" key={wing.name}>
                  <span>{wing.name}</span>
                  <strong>{wing.drawerCount.toLocaleString()}</strong>
                </div>
              ))}
            </div>
          </div>
        </>
      ) : null}
    </aside>
  );
}
