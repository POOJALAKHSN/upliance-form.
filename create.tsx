// src/pages/create.tsx
import { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  Box,
  TextField,
  Button,
  MenuItem,
  Typography,
  Checkbox,
  FormControlLabel,
} from "@mui/material";
import { addField, setFormName, saveForm, loadForm, updateField } from "../slices/formBuilderSlice";
import { useParams } from "react-router-dom";
import type { RootState } from "../store/store";

export default function Create() {
  const dispatch = useDispatch();
  const { id } = useParams();
  const formState = useSelector((state: RootState) => state.formBuilder);

  const [formName, setFormNameLocal] = useState(formState.name || "");
  const [fieldLabel, setFieldLabel] = useState("");
  const [fieldType, setFieldType] = useState("text");

  // Validation state
  const [required, setRequired] = useState(false);
  const [email, setEmail] = useState(false);
  const [minLength, setMinLength] = useState("");
  const [maxLength, setMaxLength] = useState("");
  const [min, setMin] = useState("");
  const [max, setMax] = useState("");

  const [editFieldId, setEditFieldId] = useState<string | null>(null); // track field being edited

  const fieldTypes = [
    { value: "text", label: "Text" },
    { value: "number", label: "Number" },
    { value: "date", label: "Date" },
    { value: "textarea", label: "Textarea" },
    { value: "select", label: "Select" },
    { value: "checkbox", label: "Checkbox" },
    { value: "radio", label: "Radio" },
    { value: "password", label: "Password" },
  ];

  // Load form when editing (if /create/:id)
  useEffect(() => {
    if (id) {
      dispatch(loadForm(id));
    }
  }, [id, dispatch]);

  // Keep local formName in sync with store (after load)
  useEffect(() => {
    if (formState.name) setFormNameLocal(formState.name);
  }, [formState.name]);

  const resetFieldInputs = () => {
    setFieldLabel("");
    setFieldType("text");
    setRequired(false);
    setEmail(false);
    setMinLength("");
    setMaxLength("");
    setMin("");
    setMax("");
    setEditFieldId(null);
  };

  const handleAddOrUpdateField = () => {
    if (!fieldLabel) {
      alert("Please enter field label");
      return;
    }

    const validationRules: any = {};
    if (required) validationRules.required = true;
    if (email) validationRules.email = true;
    if (minLength) validationRules.minLength = Number(minLength);
    if (maxLength) validationRules.maxLength = Number(maxLength);
    if (min) validationRules.min = Number(min);
    if (max) validationRules.max = Number(max);

    if (editFieldId) {
      // update existing
      dispatch(
        updateField({
          id: editFieldId,
          changes: {
            label: fieldLabel,
            type: fieldType,
            validation: validationRules,
          },
        })
      );
    } else {
      // add new
      dispatch(
        addField({
          key: fieldLabel.toLowerCase().replace(/\s+/g, "_"),
          label: fieldLabel,
          type: fieldType,
          options:
            fieldType === "select" || fieldType === "checkbox" || fieldType === "radio"
              ? ["Option 1", "Option 2"]
              : [],
          validation: validationRules,
          derived: { isDerived: false, parentKeys: [], expression: "" },
        })
      );
    }

    resetFieldInputs();
  };

  const handleEditClick = (field: any) => {
    setEditFieldId(field.id);
    setFieldLabel(field.label);
    setFieldType(field.type);
    setRequired(!!field.validation?.required);
    setEmail(!!field.validation?.email);
    setMinLength(field.validation?.minLength ?? "");
    setMaxLength(field.validation?.maxLength ?? "");
    setMin(field.validation?.min ?? "");
    setMax(field.validation?.max ?? "");
  };

  const handleSaveFormName = () => {
    if (!formName) {
      alert("Please enter form name");
      return;
    }
    dispatch(setFormName(formName));
    dispatch(saveForm());
  };

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4">Create / Edit Form</Typography>

      {/* Form Name */}
      <Box sx={{ mt: 2 }}>
        <TextField
          label="Form Name"
          value={formName}
          onChange={(e) => setFormNameLocal(e.target.value)}
          sx={{ mr: 2 }}
        />
        <Button variant="contained" onClick={handleSaveFormName}>
          Save Form Name
        </Button>
      </Box>

      {/* Field Creator */}
      <Box sx={{ mt: 4 }}>
        <TextField
          label="Field Label"
          value={fieldLabel}
          onChange={(e) => setFieldLabel(e.target.value)}
          sx={{ mr: 2 }}
        />

        <TextField
          select
          label="Field Type"
          value={fieldType}
          onChange={(e) => setFieldType(e.target.value)}
          sx={{ mr: 2, minWidth: 160 }}
        >
          {fieldTypes.map((option) => (
            <MenuItem key={option.value} value={option.value}>
              {option.label}
            </MenuItem>
          ))}
        </TextField>

        <FormControlLabel
          control={<Checkbox checked={required} onChange={(e) => setRequired(e.target.checked)} />}
          label="Required"
        />

        {fieldType === "text" && (
          <>
            <FormControlLabel
              control={<Checkbox checked={email} onChange={(e) => setEmail(e.target.checked)} />}
              label="Email"
            />
            <TextField
              label="Min Length"
              type="number"
              value={minLength}
              onChange={(e) => setMinLength(e.target.value)}
              sx={{ width: 120, mr: 2 }}
            />
            <TextField
              label="Max Length"
              type="number"
              value={maxLength}
              onChange={(e) => setMaxLength(e.target.value)}
              sx={{ width: 120, mr: 2 }}
            />
          </>
        )}

        {fieldType === "number" && (
          <>
            <TextField
              label="Min Value"
              type="number"
              value={min}
              onChange={(e) => setMin(e.target.value)}
              sx={{ width: 120, mr: 2 }}
            />
            <TextField
              label="Max Value"
              type="number"
              value={max}
              onChange={(e) => setMax(e.target.value)}
              sx={{ width: 120, mr: 2 }}
            />
          </>
        )}

        <Box sx={{ mt: 2 }}>
          <Button variant="contained" onClick={handleAddOrUpdateField}>
            {editFieldId ? "Update Field" : "Add Field"}
          </Button>
          {editFieldId && (
            <Button variant="outlined" sx={{ ml: 2 }} onClick={resetFieldInputs}>
              Cancel
            </Button>
          )}
          <Button
            variant="outlined"
            sx={{ ml: 2 }}
            onClick={() => {
              dispatch(setFormName(formName));
              dispatch(saveForm());
            }}
          >
            Save Form
          </Button>
        </Box>
      </Box>

      {/* Show current fields */}
      <Box sx={{ mt: 4 }}>
        <Typography variant="h6">Current Fields</Typography>
        {formState.fields.length === 0 && <Typography>No fields added yet.</Typography>}
        {formState.fields.map((f) => (
          <Box key={f.id} sx={{ display: "flex", alignItems: "center", mb: 1 }}>
            <Typography sx={{ flex: 1 }}>
              {f.label} ({f.type})
            </Typography>
            <Button size="small" variant="outlined" onClick={() => handleEditClick(f)}>
              Edit
            </Button>
          </Box>
        ))}
      </Box>
    </Box>
  );
}
