"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Plus, Trash2 } from "lucide-react";

import {
  useCreatePackageMutation,
  useUpdatePackageMutation
} from "@/app/redux/fetchers/package/packageApi";
import { toast } from "sonner";

// ─── Types ─────────────────────────────
type Event = {
  eventName: string;
  photographers: string;
  cinematographers: string;
  features: string[];  // Form expects strings
};

type Day = {
  dayName: string;
  events: Event[];
};

type Service = {
  title: string;
  description: string;
  amount: string;
  days: Day[];
};

// ─── Helpers ───────────────────────────
const newEvent = (): Event => ({
  eventName: "",
  photographers: "",
  cinematographers: "",
  features: [""],
});

const newDay = (): Day => ({
  dayName: "",
  events: [],
});

// Helper function to transform API data to form data
const transformApiToFormData = (apiData: any): Service => {
  return {
    title: apiData.title || "",
    description: apiData.description || "",
    amount: String(apiData.amount || ""),
    days: apiData.days?.map((day: any) => ({
      dayName: day.dayName || "",
      events: day.events?.map((event: any) => ({
        eventName: event.eventName || "",
        photographers: String(event.photographers || ""),
        cinematographers: String(event.cinematographers || ""),
        // Transform features from objects to strings
        features: event.features?.map((feature: any) => feature.name || feature) || [""],
      })) || [],
    })) || [],
  };
};

export default function PackageForm({
  editData,
  onClose,
}: {
  editData?: any;
  onClose: () => void;
}) {
  const [createPackage, { isLoading: isCreating }] = useCreatePackageMutation();
  const [updatePackage, { isLoading: isUpdating }] = useUpdatePackageMutation();

  const [service, setService] = useState<Service>({
    title: "",
    description: "",
    amount: "",
    days: [],
  });

  const isLoading = isCreating || isUpdating;

  // ─── Load edit data with transformation ───────────────
  useEffect(() => {
    if (editData) {
      const transformedData = transformApiToFormData(editData);
      setService(transformedData);
    }
  }, [editData]);

  // ─── handlers ─────────────────────
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setService((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const addDay = () =>
    setService((prev) => ({
      ...prev,
      days: [...prev.days, newDay()],
    }));

  const removeDay = (dayIndex: number) => {
    setService((prev) => ({
      ...prev,
      days: prev.days.filter((_, index) => index !== dayIndex),
    }));
  };

  const addEvent = (di: number) => {
    const days = [...service.days];
    days[di].events.push(newEvent());
    setService({ ...service, days });
  };

  const removeEvent = (dayIndex: number, eventIndex: number) => {
    const days = [...service.days];
    days[dayIndex].events = days[dayIndex].events.filter((_, index) => index !== eventIndex);
    setService({ ...service, days });
  };

  const updateEventFeature = (dayIndex: number, eventIndex: number, featureIndex: number, value: string) => {
    const days = [...service.days];
    days[dayIndex].events[eventIndex].features[featureIndex] = value;
    setService({ ...service, days });
  };

  const addEventFeature = (dayIndex: number, eventIndex: number) => {
    const days = [...service.days];
    days[dayIndex].events[eventIndex].features.push("");
    setService({ ...service, days });
  };

  const removeEventFeature = (dayIndex: number, eventIndex: number, featureIndex: number) => {
    const days = [...service.days];
    days[dayIndex].events[eventIndex].features = days[dayIndex].events[eventIndex].features.filter(
      (_, index) => index !== featureIndex
    );
    setService({ ...service, days });
  };

  // ─── SUBMIT (CREATE / UPDATE) ───
  const handleSubmit = async () => {
    // Validation
    if (!service.title.trim()) {
      toast.error("Please enter a package title");
      return;
    }
    if (!service.amount || Number(service.amount) <= 0) {
      toast.error("Please enter a valid amount");
      return;
    }

    const payload = {
      title: service.title,
      description: service.description,
      amount: Number(service.amount),
      days: service.days.map((day) => ({
        dayName: day.dayName,
        events: day.events.map((event) => ({
          eventName: event.eventName,
          photographers: Number(event.photographers) || 0,
          cinematographers: Number(event.cinematographers) || 0,
          features: event.features.filter(f => f && f.trim() !== ""),
        })),
      })),
    };

    try {
      if (editData) {
        await updatePackage({
          id: editData.id,
          data: payload
        }).unwrap();
        toast.success("Package updated");
      } else {
        await createPackage(payload).unwrap();
        toast.success("Package created");
      }

      onClose();
      setService({
        title: "",
        description: "",
        amount: "",
        days: [],
      });
    } catch (error: any) {
      toast.error(error?.data?.message || "Failed to save package");
    }
  };

  // ─── UI ───────────────────────────
  return (
    <div className="space-y-6 max-w-4xl mx-auto p-6">
      {/* Basic Information Section */}
      <div className="space-y-4">
        <h2 className="text-2xl font-bold">Package Information</h2>
        
        <div className="space-y-2">
          <Label htmlFor="title" className="text-sm font-medium">
            Package Title <span className="text-red-500">*</span>
          </Label>
          <Input
            id="title"
            name="title"
            value={service.title}
            onChange={handleChange}
            placeholder="e.g., Wedding Photography Package"
            className="w-full"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="description" className="text-sm font-medium">
            Description
          </Label>
          <Textarea
            id="description"
            name="description"
            value={service.description}
            onChange={handleChange}
            placeholder="Describe what's included in this package..."
            rows={4}
            className="w-full"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="amount" className="text-sm font-medium">
            Amount (BDT) <span className="text-red-500">*</span>
          </Label>
          <Input
            id="amount"
            name="amount"
            type="number"
            value={service.amount}
            onChange={handleChange}
            placeholder="e.g., 25000"
            className="w-full"
          />
        </div>
      </div>

      {/* Days Section */}
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <h2 className="text-2xl font-bold">Package Schedule</h2>
          <Button type="button" onClick={addDay} variant="outline" size="sm">
            <Plus className="w-4 h-4 mr-2" />
            Add Day
          </Button>
        </div>

        {service.days.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground border-2 border-dashed rounded-lg">
            No days added yet. Click "Add Day" to get started.
          </div>
        ) : (
          service.days.map((day, di) => (
            <Card key={di} className="relative">
              <CardContent className="p-4 space-y-4">
                <div className="flex justify-between items-start">
                  <div className="flex-1 space-y-2">
                    <Label htmlFor={`day-${di}-name`} className="text-sm font-medium">
                      Day {di + 1} Name
                    </Label>
                    <Input
                      id={`day-${di}-name`}
                      value={day.dayName}
                      placeholder="e.g., Day 1 - Ceremony"
                      onChange={(e) => {
                        const days = [...service.days];
                        days[di].dayName = e.target.value;
                        setService({ ...service, days });
                      }}
                      className="w-full"
                    />
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => removeDay(di)}
                    className="text-red-500 hover:text-red-700"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>

                {/* Events Section */}
                <div className="space-y-4 pl-4">
                  <div className="flex justify-between items-center">
                    <Label className="text-sm font-medium">Events</Label>
                    <Button
                      type="button"
                      onClick={() => addEvent(di)}
                      variant="outline"
                      size="sm"
                    >
                      <Plus className="w-4 h-4 mr-2" />
                      Add Event
                    </Button>
                  </div>

                  {day.events.length === 0 ? (
                    <div className="text-center py-4 text-muted-foreground border rounded-lg">
                      No events for this day yet.
                    </div>
                  ) : (
                    day.events.map((event, ei) => (
                      <Card key={ei} className="border-l-4 border-l-blue-500">
                        <CardContent className="p-4 space-y-3">
                          <div className="flex justify-between items-start">
                            <h3 className="font-semibold">Event {ei + 1}</h3>
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={() => removeEvent(di, ei)}
                              className="text-red-500 hover:text-red-700"
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>

                          <div className="space-y-2">
                            <Label htmlFor={`day-${di}-event-${ei}-name`}>
                              Event Name
                            </Label>
                            <Input
                              id={`day-${di}-event-${ei}-name`}
                              value={event.eventName}
                              placeholder="e.g., Wedding Ceremony"
                              onChange={(e) => {
                                const days = [...service.days];
                                days[di].events[ei].eventName = e.target.value;
                                setService({ ...service, days });
                              }}
                            />
                          </div>

                          <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                              <Label htmlFor={`day-${di}-event-${ei}-photographers`}>
                                Number of Photographers
                              </Label>
                              <Input
                                id={`day-${di}-event-${ei}-photographers`}
                                type="number"
                                value={event.photographers}
                                placeholder="e.g., 2"
                                onChange={(e) => {
                                  const days = [...service.days];
                                  days[di].events[ei].photographers = e.target.value;
                                  setService({ ...service, days });
                                }}
                              />
                            </div>

                            <div className="space-y-2">
                              <Label htmlFor={`day-${di}-event-${ei}-cinematographers`}>
                                Number of Cinematographers
                              </Label>
                              <Input
                                id={`day-${di}-event-${ei}-cinematographers`}
                                type="number"
                                value={event.cinematographers}
                                placeholder="e.g., 1"
                                onChange={(e) => {
                                  const days = [...service.days];
                                  days[di].events[ei].cinematographers = e.target.value;
                                  setService({ ...service, days });
                                }}
                              />
                            </div>
                          </div>

                          {/* Features Section */}
                          <div className="space-y-2">
                            <div className="flex justify-between items-center">
                              <Label>Features/Inclusions</Label>
                              <Button
                                type="button"
                                onClick={() => addEventFeature(di, ei)}
                                variant="outline"
                                size="sm"
                              >
                                <Plus className="w-4 h-4 mr-2" />
                                Add Feature
                              </Button>
                            </div>
                            
                            {event.features.map((feature, fi) => (
                              <div key={fi} className="flex gap-2">
                                <Input
                                  value={feature}
                                  placeholder={`Feature ${fi + 1}`}
                                  onChange={(e) => updateEventFeature(di, ei, fi, e.target.value)}
                                  className="flex-1"
                                />
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => removeEventFeature(di, ei, fi)}
                                  className="text-red-500"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </Button>
                              </div>
                            ))}
                          </div>
                        </CardContent>
                      </Card>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {/* Form Actions */}
      <div className="flex justify-end gap-4 pt-6 border-t">
        <Button type="button" variant="outline" onClick={onClose}>
          Cancel
        </Button>
        <Button onClick={handleSubmit} disabled={isLoading}>
          {isLoading ? "Saving..." : editData ? "Update Package" : "Save Package"}
        </Button>
      </div>
    </div>
  );
}