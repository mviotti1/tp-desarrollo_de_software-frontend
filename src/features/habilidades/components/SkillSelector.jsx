import { useState } from "react";
import { SkillCreator } from "./SkillCreator.jsx";
import "../styles/skills.css";

export function SkillSelector({ options, onCreated, onBusyChange, disabled }) {
  const [selected, setSelected] = useState([]);
  return (
    <fieldset className="skill-options" disabled={disabled}>
      <legend>¿Qué habilidades querés compartir?</legend>
      <p>Elegí al menos una.</p>
      {options.map((skill) => (
        <label key={skill._id}>
          <input
            type="checkbox"
            name="habilidades"
            value={skill.codigo}
            checked={selected.includes(skill.codigo)}
            onChange={(event) =>
              setSelected((current) =>
                event.target.checked
                  ? [...current, skill.codigo]
                  : current.filter((code) => code !== skill.codigo),
              )
            }
          />
          <span>{skill.titulo}</span>
        </label>
      ))}
      <SkillCreator
        options={options}
        onCreated={onCreated}
        onBusyChange={onBusyChange}
        disabled={disabled}
        onSelected={(skill) =>
          setSelected((current) =>
            current.includes(skill.codigo)
              ? current
              : [...current, skill.codigo],
          )
        }
      />
    </fieldset>
  );
}
