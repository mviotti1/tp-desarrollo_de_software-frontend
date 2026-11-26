import { useState } from "react";
import Autocomplete, { createFilterOptions } from "@mui/material/Autocomplete";
import TextField from "@mui/material/TextField";

export function SearchableSelect({
  label,
  options,
  value,
  onValueChange,
  getOptionLabel,
  name,
  disabled,
  error,
  required,
}) {
  const [input, setInput] = useState("");
  const selected =
    options.find((option) => String(option.id) === String(value)) || null;
  return (
    <div className="searchable-select-field">
      <Autocomplete
        options={options}
        value={selected}
        inputValue={input}
        disabled={disabled}
        getOptionLabel={getOptionLabel}
        getOptionKey={(option) => String(option.id)}
        isOptionEqualToValue={(option, current) =>
          String(option.id) === String(current.id)
        }
        filterOptions={createFilterOptions({
          limit: 100,
          stringify: getOptionLabel,
        })}
        onChange={(_, option) => {
          onValueChange(option ? String(option.id) : "");
          setInput(option ? getOptionLabel(option) : "");
        }}
        onInputChange={(_, next, reason) => {
          setInput(next);
          if ((reason === "input" || reason === "clear") && value)
            onValueChange("");
        }}
        noOptionsText="No hay localidades que coincidan"
        openText="Mostrar localidades"
        closeText="Cerrar localidades"
        clearText="Borrar localidad"
        renderInput={(params) => (
          <TextField
            {...params}
            label={label}
            required={required && !selected}
            error={Boolean(error)}
            helperText={error || "Escribí y elegí una localidad de la lista."}
          />
        )}
      />
      <input
        type="hidden"
        name={name}
        value={selected ? String(selected.id) : ""}
      />
    </div>
  );
}
