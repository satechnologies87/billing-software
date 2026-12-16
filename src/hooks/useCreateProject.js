import { useState } from "react";
import { useProjects } from "../context/ProjectContext";
import { getApiError } from "../services/adminApi";

const INITIAL_FORM = {
  name: "",
  owner: "",
  contact: "",
  address: "",
  mapLink: "",
  startDate: "",
  endDate: "",
  budget: "",
  notes: "",
};

export function useCreateProject() {
  const { addProject } = useProjects();
  const [form, setForm] = useState(INITIAL_FORM);
  const [images, setImages] = useState([]);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState(null);
  const [warning, setWarning] = useState(null);

  const setField = (key) => (e) => {
    const value = e.target.value;
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const addImages = (fileList) => {
    if (!fileList || fileList.length === 0) return;
    const next = Array.from(fileList).map((file) => ({
      file,
      url: URL.createObjectURL(file),
    }));
    setImages((prev) => [...prev, ...next]);
  };

  const removeImage = (index) => {
    setImages((prev) => {
      const target = prev[index];
      if (target?.url) URL.revokeObjectURL(target.url);
      return prev.filter((_, i) => i !== index);
    });
  };

  const canSubmit = Boolean(form.name.trim() && form.owner.trim() && !saving && !saved);

  const submit = async () => {
    if (!canSubmit) return false;
    setSaving(true);
    setError(null);
    setWarning(null);

    try {
      const files = images.map((item) => item.file);
      const result = await addProject(form, files);
      if (result?.imagesFailed) {
        setSaved(true);
        setWarning("Project was created, but some images failed to upload.");
        return false;
      }
      return true;
    } catch (err) {
      setError(getApiError(err, "Failed to create project."));
      return false;
    } finally {
      setSaving(false);
    }
  };

  return {
    form,
    images,
    saving,
    saved,
    error,
    warning,
    setField,
    addImages,
    removeImage,
    canSubmit,
    submit,
  };
}
