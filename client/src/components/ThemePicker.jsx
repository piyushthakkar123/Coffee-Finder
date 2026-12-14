import { THEMES } from '../themes';

export default function ThemePicker({ theme, onChange }) {
  return (
    <div className="themes" role="radiogroup" aria-label="Colour theme">
      {THEMES.map((t) => (
        <button
          key={t.id}
          role="radio"
          aria-checked={theme === t.id}
          aria-label={t.name}
          title={t.name}
          className={'swatch' + (theme === t.id ? ' on' : '')}
          style={{ background: `conic-gradient(${t.swatch[0]} 0 33%, ${t.swatch[1]} 0 66%, ${t.swatch[2]} 0)` }}
          onClick={() => onChange(t.id)}
        />
      ))}
    </div>
  );
}
