import {
  CAMERA_PRESETS,
  SCENE_CONTROL_GROUPS,
  THEME_PRESETS,
} from "../lib/sceneControls";

function RangeControl({ control, value, onChange }) {
  return (
    <label className="control-row" key={control.key}>
      <span>{control.label}</span>
      <div className="control-input-wrap">
        <input
          type="range"
          min={control.min}
          max={control.max}
          step={control.step}
          value={value}
          onChange={(event) => onChange(control.key, Number(event.target.value))}
        />
        <strong>{typeof value === "number" ? value.toFixed(control.step < 0.01 ? 3 : 2).replace(/\.00$/, "") : value}</strong>
      </div>
    </label>
  );
}

function ToggleControl({ control, value, onChange }) {
  return (
    <label className="control-row" key={control.key}>
      <span>{control.label}</span>
      <button
        type="button"
        className={`toggle-chip${value ? " toggle-chip-on" : ""}`}
        onClick={() => onChange(control.key, !value)}
      >
        {value ? "On" : "Off"}
      </button>
    </label>
  );
}

export default function EffectsPanel({
  controls,
  onChange,
  onReset,
  themeMode,
  onThemeChange,
  cameraPreset,
  onCameraPresetChange,
}) {
  return (
    <aside className="info-card effects-card">
      <div className="effects-header">
        <div>
          <p className="eyebrow">Flight Deck</p>
          <h2>Scene Grade</h2>
          <p className="muted">Choose a mood, lock a camera route, and sculpt the skyline signal.</p>
        </div>

        <button type="button" className="reset-button" onClick={onReset}>
          Reset FX
        </button>
      </div>

      <section className="control-group">
        <p className="eyebrow">Theme Mode</p>
        <div className="chip-grid">
          {Object.entries(THEME_PRESETS).map(([key, preset]) => (
            <button
              type="button"
              key={key}
              className={`preset-chip${themeMode === key ? " preset-chip-active" : ""}`}
              onClick={() => onThemeChange(key)}
            >
              <strong>{preset.label}</strong>
              <span>{preset.ui.mood}</span>
            </button>
          ))}
        </div>
      </section>

      <section className="control-group">
        <p className="eyebrow">Camera Rail</p>
        <div className="chip-grid">
          {CAMERA_PRESETS.map((preset) => (
            <button
              type="button"
              key={preset.key}
              className={`preset-chip${cameraPreset === preset.key ? " preset-chip-active" : ""}`}
              onClick={() => onCameraPresetChange(preset.key)}
            >
              <strong>{preset.label}</strong>
              <span>{preset.description}</span>
            </button>
          ))}
        </div>
      </section>

      {SCENE_CONTROL_GROUPS.map((group) => (
        <section key={group.title} className="control-group">
          <p className="eyebrow">{group.title}</p>
          <div className="control-list">
            {group.controls.map((control) => {
              const value = controls[control.key];
              if (control.type === "toggle") {
                return (
                  <ToggleControl
                    key={control.key}
                    control={control}
                    value={value}
                    onChange={onChange}
                  />
                );
              }

              return (
                <RangeControl
                  key={control.key}
                  control={control}
                  value={value}
                  onChange={onChange}
                />
              );
            })}
          </div>
        </section>
      ))}
    </aside>
  );
}
