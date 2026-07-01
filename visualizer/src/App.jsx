import { Suspense, lazy, useEffect, useRef, useState } from "react";

import { fetchPalaceSnapshot, MCP_URL } from "./lib/mcpClient";
import {
  DEFAULT_CAMERA_PRESET,
  DEFAULT_SCENE_CONTROLS,
  DEFAULT_THEME,
  THEME_PRESETS,
} from "./lib/sceneControls";

const PalaceScene = lazy(() => import("./scene/PalaceScene"));

export default function App() {
  const [snapshot, setSnapshot] = useState(null);
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [sceneControls, setSceneControls] = useState(DEFAULT_SCENE_CONTROLS);
  const [themeMode, setThemeMode] = useState(DEFAULT_THEME);
  const [cameraPreset, setCameraPreset] = useState(DEFAULT_CAMERA_PRESET);
  const [flyMode, setFlyMode] = useState(true);
  const [showControls, setShowControls] = useState(true);
  const [pointerLocked, setPointerLocked] = useState(false);
  const controlsRef = useRef(null);

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        setLoading(true);
        setError("");
        const next = await fetchPalaceSnapshot();
        if (!active) {
          return;
        }
        setSnapshot(next);
        if (next.wings[0]) {
          setSelected({ type: "wing", data: next.wings[0] });
        }
      } catch (loadError) {
        if (!active) {
          return;
        }
        setError(loadError instanceof Error ? loadError.message : String(loadError));
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    load();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "f" || e.key === "F") {
        setFlyMode((prev) => !prev);
      }
      if (e.key === "h" || e.key === "H") {
        setShowControls((prev) => !prev);
      }
      if (e.key === "c" || e.key === "C") {
        cycleCameraPreset();
      }
      if (e.key === "t" || e.key === "T") {
        cycleTheme();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [cameraPreset, themeMode]);

  function updateSceneControl(key, value) {
    setSceneControls((current) => ({
      ...current,
      [key]: value,
    }));
  }

  function cycleCameraPreset() {
    const presets = ["overview", "orbital", "district", "zenith"];
    const idx = presets.indexOf(cameraPreset);
    setCameraPreset(presets[(idx + 1) % presets.length]);
  }

  function cycleTheme() {
    const themes = ["midnight", "aurora", "solaris"];
    const idx = themes.indexOf(themeMode);
    setThemeMode(themes[(idx + 1) % themes.length]);
  }

  const theme = THEME_PRESETS[themeMode];

  return (
    <div className={`app-shell ${theme.ui.shellClass} ${flyMode ? "fly-mode" : ""} ${pointerLocked ? "pointer-locked" : ""}`}>
      <div className="hud-canvas">
        {loading ? (
          <div className="hud-overlay">
            <div className="hud-loading">
              <div className="hud-loading-spinner" />
              <span>Loading palace...</span>
            </div>
          </div>
        ) : error ? (
          <div className="hud-overlay">
            <div className="hud-error">{error}</div>
          </div>
        ) : snapshot ? (
          <Suspense
            fallback={
              <div className="hud-overlay">
                <div className="hud-loading">
                  <div className="hud-loading-spinner" />
                  <span>Loading 3D scene...</span>
                </div>
              </div>
            }
          >
            <PalaceScene
              snapshot={snapshot}
              selected={selected}
              onSelect={setSelected}
              controls={sceneControls}
              theme={theme}
              cameraPreset={cameraPreset}
              flyMode={flyMode}
              pointerLocked={pointerLocked}
              onLockChange={(locked) => {
                setPointerLocked(locked);
                if (!locked && flyMode) {
                  setFlyMode(false);
                }
              }}
            />
          </Suspense>
        ) : null}
      </div>

      <div className="hud-top-left">
        <div className="hud-stats">
          <div className="hud-stat">
            <span className="hud-stat-label">Wings</span>
            <span className="hud-stat-value">{snapshot?.wings.length || 0}</span>
          </div>
          <div className="hud-stat">
            <span className="hud-stat-label">Rooms</span>
            <span className="hud-stat-value">
              {snapshot?.wings.reduce((acc, w) => acc + w.rooms.length, 0) || 0}
            </span>
          </div>
          <div className="hud-stat">
            <span className="hud-stat-label">Drawers</span>
            <span className="hud-stat-value">
              {snapshot?.status.totalDrawers.toLocaleString() || 0}
            </span>
          </div>
          <div className="hud-stat">
            <span className="hud-stat-label">Tunnels</span>
            <span className="hud-stat-value">{snapshot?.tunnels.length || 0}</span>
          </div>
        </div>
      </div>

      <div className="hud-top-right">
        <div className="hud-presets">
          <button className="hud-btn" onClick={cycleTheme} title="Cycle theme (T)">
            <span className="hud-btn-label">{theme.label}</span>
          </button>
          <button className="hud-btn" onClick={cycleCameraPreset} title="Cycle camera (C)">
            <span className="hud-btn-label">{cameraPreset}</span>
          </button>
        </div>
      </div>

      <div className="hud-bottom-left">
        {showControls && (
          <div className="hud-controls">
            <div className="hud-controls-title">Controls</div>
            <div className="hud-controls-grid">
              <div className="hud-control-item">
                <kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd>
                <span>Move</span>
              </div>
              <div className="hud-control-item">
                <kbd>Mouse</kbd>
                <span>Look</span>
              </div>
              <div className="hud-control-item">
                <kbd>Shift</kbd>
                <span>Boost</span>
              </div>
              <div className="hud-control-item">
                <kbd>F</kbd>
                <span>Fly Mode</span>
              </div>
              <div className="hud-control-item">
                <kbd>C</kbd>
                <span>Camera</span>
              </div>
              <div className="hud-control-item">
                <kbd>T</kbd>
                <span>Theme</span>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="hud-bottom-right">
        <div className="hud-effects">
          <button
            className={`hud-btn hud-btn-toggle ${sceneControls.bloomEnabled ? "active" : ""}`}
            onClick={() => updateSceneControl("bloomEnabled", !sceneControls.bloomEnabled)}
          >
            Bloom
          </button>
          <button
            className={`hud-btn hud-btn-toggle ${sceneControls.filmEnabled ? "active" : ""}`}
            onClick={() => updateSceneControl("filmEnabled", !sceneControls.filmEnabled)}
          >
            Film
          </button>
          <button
            className={`hud-btn hud-btn-toggle ${sceneControls.rgbShiftEnabled ? "active" : ""}`}
            onClick={() => updateSceneControl("rgbShiftEnabled", !sceneControls.rgbShiftEnabled)}
          >
            Chromatic
          </button>
        </div>
      </div>

      <div className="hud-center">
        {pointerLocked && (
          <div className="hud-crosshair">
            <div className="hud-crosshair-dot" />
          </div>
        )}
      </div>

      {selected && (
        <div className="hud-selection">
          <div className="hud-selection-type">{selected.type}</div>
          <div className="hud-selection-name">
            {selected.type === "wing"
              ? selected.data.name
              : selected.data.name}
          </div>
          <div className="hud-selection-meta">
            {selected.type === "wing" && (
              <>
                <span>{selected.data.rooms.length} rooms</span>
                <span>
                  {selected.data.rooms.reduce((acc, r) => acc + r.drawerCount, 0)} drawers
                </span>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
