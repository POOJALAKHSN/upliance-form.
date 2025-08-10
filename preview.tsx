import { useEffect, useState, useRef } from "react";
import { useSelector, useDispatch } from "react-redux";
import {
  Box,
  Typography,
  TextField,
  MenuItem,
  FormControlLabel,
  Checkbox,
  RadioGroup,
  Radio,
  Button,
} from "@mui/material";
import { useParams } from "react-router-dom";
import { loadForm } from "../slices/formBuilderSlice";
import type { RootState } from "../store/store";

export default function Preview() {
  const dispatch = useDispatch();
  const { id } = useParams();
  const form = useSelector((state: RootState) => state.formBuilder);

  const [values, setValues] = useState<Record<string, any>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const initialisedRef = useRef(false);

  // Load form when route id provided
  useEffect(() => {
    if (id) dispatch(loadForm(id));
  }, [id, dispatch]);

  // initialize values from defaults when fields change (only once after load)
  useEffect(() => {
    if (!form.fields.length) return;
    if (initialisedRef.current) return;
    const v: Record<string, any> = {};
    form.fields.forEach((f) => {
      v[f.key] = f.defaultValue ?? (f.type === "checkbox" ? [] : "");
    });
    setValues(v);
    initialisedRef.current = true;
  }, [form.fields]);

  const validateField = (value: any, rules: any, type: string) => {
    if (!rules) return "";

    if (
      rules.required &&
      (value === "" || value == null || (Array.isArray(value) && value.length === 0))
    ) {
      return "This field is required";
    }
    if (rules.email) {
      const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!re.test(String(value))) return "Invalid email address";
    }
    if (rules.minLength && String(value).length < rules.minLength) {
      return `Minimum length is ${rules.minLength}`;
    }
    if (rules.maxLength && String(value).length > rules.maxLength) {
      return `Maximum length is ${rules.maxLength}`;
    }
    if (type === "number") {
      const num = Number(value);
      if (rules.min != null && num < rules.min) {
        return `Minimum value is ${rules.min}`;
      }
      if (rules.max != null && num > rules.max) {
        return `Maximum value is ${rules.max}`;
      }
    }
    // ✅ Password validation
    if (type === "password" && value) {
      const hasNumber = /\d/.test(value);
      if (value.length < 8 || !hasNumber) {
        return "Password must be at least 8 characters and include a number.";
      }
    }
    return "";
  };

  const handleChange = (key: string, value: any, rules: any, type: string) => {
    setValues((prev) => ({ ...prev, [key]: value }));
    const err = validateField(value, rules, type);
    setErrors((prev) => ({ ...prev, [key]: err }));
  };

  // ✅ Compute derived fields whenever values or fields change
  useEffect(() => {
    if (!form.fields.length) return;
    setValues((prevValues) => {
      const newValues = { ...prevValues };
      form.fields.forEach((field) => {
        if (field.derived?.isDerived) {
          try {
            const ctxKeys = field.derived.parentKeys || [];
            const args = ctxKeys;
            const argVals = ctxKeys.map((k) => newValues[k]);
            if (!field.derived.expression || !field.derived.expression.trim()) {
              newValues[field.key] = "";
              return;
            }
            const fn = new Function(...args, `return (${field.derived!.expression});`);
            const computed = fn(...argVals);
            newValues[field.key] = computed;
          } catch {
            newValues[field.key] = "";
          }
        }
      });
      return newValues;
    });
  }, [values, form.fields]);

  const handleSubmit = () => {
    let newErrors: Record<string, string> = {};
    form.fields.forEach((f: any) => {
      const err = validateField(values[f.key], f.validation, f.type);
      if (err) newErrors[f.key] = err;
    });
    setErrors(newErrors);

    if (Object.keys(newErrors).length === 0) {
      // ✅ Save submission to localStorage
      const storageKey = `submissions_${form.id || form.name}`;
      const existing = JSON.parse(localStorage.getItem(storageKey) || "[]");
      existing.push(values);
      localStorage.setItem(storageKey, JSON.stringify(existing));

      alert("Form submitted successfully!");
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" gutterBottom>
        {form.name || "Untitled Form"}
      </Typography>

      {form.fields.map((field: any) => {
        switch (field.type) {
          case "text":
          case "number":
          case "date":
          case "password":
            return (
              <Box key={field.id} sx={{ mb: 2 }}>
                <TextField
                  type={field.type}
                  label={field.label}
                  fullWidth
                  value={values[field.key] ?? ""}
                  onChange={(e) =>
                    handleChange(field.key, e.target.value, field.validation, field.type)
                  }
                  error={!!errors[field.key]}
                  helperText={errors[field.key] || ""}
                />
              </Box>
            );

          case "textarea":
            return (
              <Box key={field.id} sx={{ mb: 2 }}>
                <TextField
                  multiline
                  rows={4}
                  label={field.label}
                  fullWidth
                  value={values[field.key] ?? ""}
                  onChange={(e) =>
                    handleChange(field.key, e.target.value, field.validation, field.type)
                  }
                  error={!!errors[field.key]}
                  helperText={errors[field.key] || ""}
                />
              </Box>
            );

          case "select":
            return (
              <Box key={field.id} sx={{ mb: 2 }}>
                <TextField
                  select
                  label={field.label}
                  fullWidth
                  value={values[field.key] ?? ""}
                  onChange={(e) =>
                    handleChange(field.key, e.target.value, field.validation, field.type)
                  }
                  error={!!errors[field.key]}
                  helperText={errors[field.key] || ""}
                >
                  {field.options?.map((opt: string, idx: number) => (
                    <MenuItem key={idx} value={opt}>
                      {opt}
                    </MenuItem>
                  ))}
                </TextField>
              </Box>
            );

          case "checkbox":
            return (
              <Box key={field.id} sx={{ mb: 2 }}>
                {field.options?.map((opt: string, idx: number) => (
                  <FormControlLabel
                    key={idx}
                    control={
                      <Checkbox
                        checked={
                          Array.isArray(values[field.key]) &&
                          values[field.key].includes(opt)
                        }
                        onChange={(e) => {
                          let selected = values[field.key] || [];
                          if (e.target.checked) selected = [...selected, opt];
                          else selected = selected.filter((o: string) => o !== opt);
                          handleChange(field.key, selected, field.validation, field.type);
                        }}
                      />
                    }
                    label={opt}
                  />
                ))}
                {errors[field.key] && (
                  <Typography color="error">{errors[field.key]}</Typography>
                )}
              </Box>
            );

          case "radio":
            return (
              <Box key={field.id} sx={{ mb: 2 }}>
                <RadioGroup
                  value={values[field.key] ?? ""}
                  onChange={(e) =>
                    handleChange(field.key, e.target.value, field.validation, field.type)
                  }
                >
                  {field.options?.map((opt: string, idx: number) => (
                    <FormControlLabel key={idx} value={opt} control={<Radio />} label={opt} />
                  ))}
                </RadioGroup>
                {errors[field.key] && (
                  <Typography color="error">{errors[field.key]}</Typography>
                )}
              </Box>
            );

          default:
            return null;
        }
      })}

      <Button variant="contained" onClick={handleSubmit}>
        Submit
      </Button>
    </Box>
  );
}
