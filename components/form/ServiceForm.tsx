"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Trash } from "lucide-react";
import {
  useCreateServiceMutation,
  useDeleteServiceMutation,
  useUpdateServiceMutation,
} from "@/app/redux/fetchers/service/serviceApi";
import { toast } from "sonner";

type Props = {
  editData?: any;
  onClose?: () => void;
};

function ServiceForm({ editData, onClose }: Props) {
  const [form, setForm] = useState({
    title: "",
    description: "",
  });

  const [createService, { isLoading: createLoading }] =
    useCreateServiceMutation();

  const [updateService, { isLoading: updateLoading }] =
    useUpdateServiceMutation();

  const [deleteService, { isLoading: deleteLoading }] =
    useDeleteServiceMutation();

  useEffect(() => {
    if (editData) {
      setForm({
        title: editData.title || "",
        description: editData.description || "",
      });
    }
  }, [editData]);

  const handleChange = (key: string, value: string) => {
    setForm({ ...form, [key]: value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!form.title.trim()) {
      toast.error("Title is required");
      return;
    }

    try {
      if (editData?.id) {
        await updateService({
          id: editData.id,
          data: form,
        }).unwrap();
        toast.success("Service updated");
      } else {
        await createService(form).unwrap();
        toast.success("Service created");
      }

      setForm({
        title: "",
        description: "",
      });

      onClose?.();
    } catch (error: any) {
      toast.error(error?.data?.message || "Failed to save service");
    }
  };

  const handleDelete = async () => {
    if (!editData?.id) return;
    if (!confirm("Delete this service?")) return;

    try {
      await deleteService(editData.id).unwrap();
      toast.success("Service deleted");
      onClose?.();
    } catch (error: any) {
      toast.error(error?.data?.message || "Failed to delete service");
    }
  };

  return (
    <div className="pt-10 pb-10">
      <div className="max-w-2xl mx-auto px-6">
        <h1 className="text-4xl font-bold gradient-text mb-4">
          {editData ? "Update Service" : "Create Service"}
        </h1>

        <motion.form
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          onSubmit={handleSubmit}
          className="glass-card p-8 md:p-12 space-y-6"
        >
          {/* Title */}
          <div>
            <label className="block text-sm font-medium mb-2">
              Title
            </label>

            <input
              value={form.title}
              onChange={(e) =>
                handleChange("title", e.target.value)
              }
              placeholder="Wedding Photography"
              className="w-full px-4 py-3 rounded-xl glass bg-secondary/30 border border-border"
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium mb-2">
              Description
            </label>

            <textarea
              value={form.description}
              onChange={(e) =>
                handleChange("description", e.target.value)
              }
              placeholder="Describe your service..."
              className="w-full px-4 py-3 rounded-xl glass bg-secondary/30 border border-border min-h-[140px]"
            />
          </div>

          {/* Buttons */}
          <div className="flex gap-3">
            <button
              type="submit"
              disabled={createLoading || updateLoading}
              className="w-full text-white py-4 rounded-full bg-primary font-semibold"
            >
              {createLoading || updateLoading
                ? "Loading..."
                : editData
                ? "Update Service"
                : "Create Service"}
            </button>

            {editData && (
              <button
                type="button"
                onClick={handleDelete}
                disabled={deleteLoading}
                className="px-5 rounded-full bg-red-500 text-white"
              >
                <Trash size={18} />
              </button>
            )}
          </div>
        </motion.form>
      </div>
    </div>
  );
}

export default ServiceForm;