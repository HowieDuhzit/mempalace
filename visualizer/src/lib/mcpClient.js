const MCP_URL = import.meta.env.VITE_MCP_URL || "http://127.0.0.1:8765/mcp";

export { MCP_URL };

let requestId = 1;

async function callTool(name, args = {}) {
  const response = await fetch(MCP_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      jsonrpc: "2.0",
      id: requestId++,
      method: "tools/call",
      params: {
        name,
        arguments: args,
      },
    }),
  });

  if (!response.ok) {
    throw new Error(`MCP request failed with ${response.status}`);
  }

  const payload = await response.json();
  if (payload.error) {
    throw new Error(payload.error.message || "MCP error");
  }

  const text = payload.result?.content?.[0]?.text;
  if (!text) {
    throw new Error(`Tool ${name} returned no content.`);
  }

  try {
    return JSON.parse(text);
  } catch (error) {
    throw new Error(`Tool ${name} returned non-JSON text.`);
  }
}

function layoutWings(taxonomy) {
  const wings = Object.entries(taxonomy)
    .map(([name, rooms]) => {
      const roomEntries = Object.entries(rooms)
        .map(([roomName, drawerCount]) => ({ name: roomName, drawerCount }))
        .sort((a, b) => b.drawerCount - a.drawerCount || a.name.localeCompare(b.name));

      const drawerCount = roomEntries.reduce((total, room) => total + room.drawerCount, 0);
      return { name, rooms: roomEntries, drawerCount };
    })
    .sort((a, b) => b.drawerCount - a.drawerCount || a.name.localeCompare(b.name));

  const radius = Math.max(10, wings.length * 1.9);

  return wings.map((wing, wingIndex) => {
    const angle = (wingIndex / Math.max(wings.length, 1)) * Math.PI * 2;
    const wingRadius = 1.8 + Math.min(wing.rooms.length * 0.14, 1.9);

    const rooms = wing.rooms.map((room, roomIndex) => {
      const roomAngle = (roomIndex / Math.max(wing.rooms.length, 1)) * Math.PI * 2;
      const roomRing = wingRadius * 0.66;
      return {
        ...room,
        wing: wing.name,
        height: 0.8 + Math.min(room.drawerCount * 0.22, 10),
        shareOfWing: wing.drawerCount > 0 ? Math.round((room.drawerCount / wing.drawerCount) * 100) : 0,
        position: [Math.cos(roomAngle) * roomRing, 0, Math.sin(roomAngle) * roomRing],
      };
    });

    return {
      ...wing,
      rooms,
      radius: wingRadius,
      position: [Math.cos(angle) * radius, 0, Math.sin(angle) * radius],
      colorIndex: wingIndex,
    };
  });
}

function buildTunnels(wings) {
  const byRoom = new Map();

  for (const wing of wings) {
    for (const room of wing.rooms) {
      if (!byRoom.has(room.name)) {
        byRoom.set(room.name, []);
      }

      byRoom.get(room.name).push({
        roomName: room.name,
        wingName: wing.name,
        drawerCount: room.drawerCount,
        point: [
          wing.position[0] + room.position[0],
          Math.max(0.6, room.height * 0.72),
          wing.position[2] + room.position[2],
        ],
      });
    }
  }

  const tunnels = [];
  for (const [roomName, matches] of byRoom.entries()) {
    if (matches.length < 2) {
      continue;
    }

    for (let index = 0; index < matches.length - 1; index += 1) {
      const start = matches[index];
      const end = matches[index + 1];
      tunnels.push({
        id: `${roomName}-${start.wingName}-${end.wingName}`,
        roomName,
        start,
        end,
        strength: Math.min(start.drawerCount, end.drawerCount),
      });
    }
  }

  return tunnels
    .sort((a, b) => b.strength - a.strength || a.roomName.localeCompare(b.roomName))
    .slice(0, 32);
}

export async function fetchPalaceSnapshot() {
  const taxonomyPayload = await callTool("mempalace_get_taxonomy");
  const taxonomy = taxonomyPayload.taxonomy || {};
  const wings = layoutWings(taxonomy);
  const tunnels = buildTunnels(wings);
  const totalRooms = wings.reduce((total, wing) => total + wing.rooms.length, 0);
  const totalDrawers = wings.reduce((total, wing) => total + wing.drawerCount, 0);

  if (wings.length === 0) {
    throw new Error("Run: mempalace init <dir> && mempalace mine <dir>");
  }

  return {
    status: {
      totalDrawers,
      palacePath: "",
    },
    wings,
    tunnels,
    totalRooms,
  };
}
