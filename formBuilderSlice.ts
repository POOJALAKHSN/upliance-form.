import { createSlice } from "@reduxjs/toolkit";
import { v4 as uuid } from "uuid";

export type FieldType =
  | "text"
  | "number"
  | "textarea"
  | "select"
  | "radio"
  | "checkbox"
  | "date";

export interface ValidationRules {
  required?: boolean;
  minLength?: number;
  maxLength?: number;
  email?: boolean;
  min?: number;
  max?: number;
}

export interface DerivedConfig {
  isDerived: boolean;
  parentKeys: string[];
  expression: string;
}

export interface FieldSchema {
  id: string;
  key: string;
  type: FieldType;
  label: string;
  defaultValue?: any;
  options?: string[];
  validation?: ValidationRules;
  derived?: DerivedConfig;
}

export interface FormBuilderState {
  id?: string;
  name: string;
  fields: FieldSchema[];
}

const initialState: FormBuilderState = {
  id: undefined,
  name: "",
  fields: [],
};

const formBuilderSlice = createSlice({
  name: "formBuilder",
  initialState,
  reducers: {
    setFormName(state, action) {
      state.name = action.payload;
    },
    addField(state, action) {
      const id = uuid();
      const payload = action.payload || {};
      const key =
        payload.key ||
        (payload.label
          ? payload.label.toLowerCase().replace(/\s+/g, "_")
          : `field_${id.slice(0, 6)}`);
      state.fields.push({
        id,
        key,
        type: payload.type || "text",
        label: payload.label || "Untitled",
        defaultValue: payload.defaultValue ?? "",
        options: payload.options ? [...payload.options] : [],
        validation: payload.validation ? { ...payload.validation } : {},
        derived:
          payload.derived ?? { isDerived: false, parentKeys: [], expression: "" },
      });
    },
    updateField(state, action) {
      const index = state.fields.findIndex((f) => f.id === action.payload.id);
      if (index >= 0) {
        state.fields[index] = action.payload;
      }
    },
    removeField(state, action) {
      state.fields = state.fields.filter((f) => f.id !== action.payload);
    },
    moveField(state, action) {
      const { fromIndex, toIndex } = action.payload;
      const [moved] = state.fields.splice(fromIndex, 1);
      state.fields.splice(toIndex, 0, moved);
    },
    resetForm(state) {
      state.id = undefined;
      state.name = "";
      state.fields = [];
    },
    saveForm(state) {
      if (!state.name || state.fields.length === 0) {
        alert("Please enter a form name and add at least one field.");
        return;
      }

      const savedForms = JSON.parse(
        localStorage.getItem("upliance_forms") || "[]"
      );

      const newForm = {
        id: state.id || uuid(),
        name: state.name,
        fields: state.fields,
        createdAt: new Date().toISOString(),
      };

      const updatedForms = [
        ...savedForms.filter((f: any) => f.id !== newForm.id),
        newForm,
      ];

      localStorage.setItem("upliance_forms", JSON.stringify(updatedForms));

      (state as any).id = newForm.id;
    },
    loadForm(state, action) {
      const formId = action.payload;
      const savedForms = JSON.parse(
        localStorage.getItem("upliance_forms") || "[]"
      );
      const foundForm = savedForms.find((f: any) => f.id === formId);

      if (foundForm) {
        state.id = foundForm.id;
        state.name = foundForm.name;
        state.fields = (foundForm.fields || []).map((f: any) => ({
          ...f,
          validation: { ...(f.validation || {}) },
          options: f.options ? [...f.options] : [],
          derived: f.derived
            ? { ...f.derived }
            : { isDerived: false, parentKeys: [], expression: "" },
        }));
      }
    },
  },
});

export const {
  setFormName,
  addField,
  updateField,
  removeField,
  resetForm,
  saveForm,
  loadForm,
  moveField,
} = formBuilderSlice.actions;

export default formBuilderSlice.reducer;
