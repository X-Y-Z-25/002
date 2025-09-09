// app/resume/_components/entry-form.jsx
"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { format, parse } from "date-fns";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { entrySchema } from "@/app/lib/schema";
import { 
  Sparkles, 
  PlusCircle, 
  X, 
  Pencil, 
  Save, 
  Loader2, 
  Calendar,
  Building,
  User,
  Clock,
  CheckCircle,
  AlertCircle,
  Trash2,
  Edit3,
  ExternalLink,
  Award,
  Star,
  Globe
} from "lucide-react";
import { improveWithAI } from "@/actions/resume";
import { toast } from "sonner";
import useFetch from "@/hooks/use-fetch";

const formatDisplayDate = (dateString) => {
  if (!dateString) return "";
  const date = parse(dateString, "yyyy-MM", new Date());
  return format(date, "MMM yyyy");
};

export function EntryForm({ type, entries, onChange }) {
  const [isAdding, setIsAdding] = useState(false);
  const [editingIndex, setEditingIndex] = useState(null);

  const {
    register,
    handleSubmit: handleValidation,
    formState: { errors },
    reset,
    watch,
    setValue,
  } = useForm({
    resolver: zodResolver(entrySchema),
    defaultValues: {
      title: "",
      organization: "",
      startDate: "",
      endDate: "",
      description: "",
      current: false,
    },
  });

  const current = watch("current");

  const handleAdd = handleValidation((data) => {
    const formattedEntry = {
      ...data,
      startDate: formatDisplayDate(data.startDate),
      endDate: data.current ? "" : formatDisplayDate(data.endDate),
    };

    if (editingIndex !== null) {
      // Update existing entry
      const newEntries = [...entries];
      newEntries[editingIndex] = formattedEntry;
      onChange(newEntries);
      setEditingIndex(null);
    } else {
      // Add new entry
      onChange([...entries, formattedEntry]);
    }

    reset();
    setIsAdding(false);
  });

  const handleDelete = (index) => {
    const newEntries = entries.filter((_, i) => i !== index);
    onChange(newEntries);
    toast.success(`${type} entry deleted successfully`);
  };

  const handleEdit = (index) => {
    const entry = entries[index];
    setValue("title", entry.title);
    setValue("organization", entry.organization);
    setValue("startDate", entry.startDate ? format(parse(entry.startDate, "MMM yyyy", new Date()), "yyyy-MM") : "");
    setValue("endDate", entry.endDate ? format(parse(entry.endDate, "MMM yyyy", new Date()), "yyyy-MM") : "");
    setValue("description", entry.description);
    setValue("current", entry.current);
    setEditingIndex(index);
    setIsAdding(true);
  };

  const handleCancel = () => {
    reset();
    setIsAdding(false);
    setEditingIndex(null);
  };

  const {
    loading: isImproving,
    fn: improveWithAIFn,
    data: improvedContent,
    error: improveError,
  } = useFetch(improveWithAI);

  // Add this effect to handle the improvement result
  useEffect(() => {
    if (improvedContent && !isImproving) {
      setValue("description", improvedContent);
      toast.success("Description improved successfully!");
    }
    if (improveError) {
      toast.error(improveError.message || "Failed to improve description");
    }
  }, [improvedContent, improveError, isImproving, setValue]);

  // Replace handleImproveDescription with this
  const handleImproveDescription = async () => {
    const description = watch("description");
    if (!description) {
      toast.error("Please enter a description first");
      return;
    }

    await improveWithAIFn({
      current: description,
      type: type.toLowerCase(), // 'experience', 'education', or 'project'
    });
  };

  const getTypeColor = () => {
    switch (type.toLowerCase()) {
      case "experience":
        return "bg-orange-100 text-orange-800 border-orange-200";
      case "education":
        return "bg-blue-100 text-blue-800 border-blue-200";
      case "project":
        return "bg-green-100 text-green-800 border-green-200";
      case "achievement":
        return "bg-yellow-100 text-yellow-800 border-yellow-200";
      case "certificate":
        return "bg-pink-100 text-pink-800 border-pink-200";
      case "language":
        return "bg-cyan-100 text-cyan-800 border-cyan-200";
      default:
        return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  const getTypeIcon = () => {
    switch (type.toLowerCase()) {
      case "experience":
        return <Building className="h-4 w-4" />;
      case "education":
        return <User className="h-4 w-4" />;
      case "project":
        return <ExternalLink className="h-4 w-4" />;
      case "achievement":
        return <Award className="h-4 w-4" />;
      case "certificate":
        return <Star className="h-4 w-4" />;
      case "language":
        return <Globe className="h-4 w-4" />;
      default:
        return <Pencil className="h-4 w-4" />;
    }
  };

  const getFieldLabels = () => {
    switch (type.toLowerCase()) {
      case "experience":
        return {
          title: "Job Title",
          organization: "Company",
          titlePlaceholder: "e.g., Senior Software Engineer",
          orgPlaceholder: "e.g., Google Inc.",
          showDates: true,
          showDescription: true,
        };
      case "education":
        return {
          title: "Degree/Course",
          organization: "Institution",
          titlePlaceholder: "e.g., Bachelor of Science in Computer Science",
          orgPlaceholder: "e.g., Stanford University",
          showDates: true,
          showDescription: true,
        };
      case "project":
        return {
          title: "Project Name",
          organization: "Technologies Used",
          titlePlaceholder: "e.g., E-commerce Platform",
          orgPlaceholder: "e.g., React, Node.js, MongoDB",
          showDates: true,
          showDescription: true,
        };
      case "achievement":
        return {
          title: "Achievement/Award",
          organization: "Issuing Organization",
          titlePlaceholder: "e.g., Employee of the Year",
          orgPlaceholder: "e.g., Company Name",
          showDates: true,
          showDescription: true,
        };
      case "certificate":
        return {
          title: "Certificate Name",
          organization: "Issuing Organization",
          titlePlaceholder: "e.g., AWS Certified Solutions Architect",
          orgPlaceholder: "e.g., Amazon Web Services",
          showDates: true,
          showDescription: true,
        };
      case "language":
        return {
          title: "Language",
          organization: "Proficiency Level",
          titlePlaceholder: "e.g., Spanish",
          orgPlaceholder: "e.g., Fluent, Intermediate, Basic",
          showDates: false,
          showDescription: false,
        };
      default:
        return {
          title: "Title",
          organization: "Organization",
          titlePlaceholder: "Enter title",
          orgPlaceholder: "Enter organization",
          showDates: true,
          showDescription: true,
        };
    }
  };

  const labels = getFieldLabels();
  const shouldShowDates = labels.showDates;
  const shouldShowDescription = labels.showDescription;

  return (
    <div className="space-y-6">
      {/* Existing Entries */}
      <div className="space-y-4">
        {entries.length === 0 && !isAdding && (
          <div className="text-center py-8 border-2 border-dashed border-gray-600 rounded-lg bg-gray-800">
            <div className="flex flex-col items-center gap-2">
              <div className={`p-3 rounded-full ${getTypeColor()}`}>
                {getTypeIcon()}
              </div>
              <h3 className="text-lg font-medium text-gray-200">No {type} entries yet</h3>
              <p className="text-gray-400">Add your first {type.toLowerCase()} to get started</p>
            </div>
          </div>
        )}
        
        {entries.map((item, index) => (
          <Card key={index} className="group hover:shadow-md transition-shadow duration-200 bg-gray-800 border-gray-600">
            <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-3">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <div className={`p-2 rounded-full ${getTypeColor()}`}>
                    {getTypeIcon()}
                  </div>
                  <div className="flex-1">
                    <CardTitle className="text-lg font-semibold text-gray-200">
                      {item.title}
                    </CardTitle>
                    <p className="text-sm text-gray-400 font-medium">
                      {item.organization}
                    </p>
                  </div>
                </div>
                {shouldShowDates && (
                  <div className="flex items-center gap-2 text-sm text-gray-400">
                    <Clock className="h-4 w-4" />
                    <span>
                      {item.current
                        ? `${item.startDate} - Present`
                        : `${item.startDate} - ${item.endDate}`}
                    </span>
                    {item.current && (
                      <Badge variant="secondary" className="text-xs bg-blue-900 text-blue-300 border-blue-700">
                        Current
                      </Badge>
                    )}
                  </div>
                )}
              </div>
              <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleEdit(index)}
                  className="h-8 w-8 p-0 text-gray-400 hover:text-gray-200 hover:bg-gray-700"
                >
                  <Edit3 className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleDelete(index)}
                  className="h-8 w-8 p-0 text-red-400 hover:text-red-300 hover:bg-red-900/20"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </CardHeader>
            {shouldShowDescription && (
              <CardContent>
                <div className="prose prose-sm max-w-none">
                  <p className="text-gray-300 whitespace-pre-wrap leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </CardContent>
            )}
          </Card>
        ))}
      </div>

      {/* Add/Edit Form */}
      {isAdding && (
        <Card className="border-2 border-blue-600 bg-blue-900/20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-white">
              <div className={`p-2 rounded-full ${getTypeColor()}`}>
                {getTypeIcon()}
              </div>
              {editingIndex !== null ? `Edit ${type}` : `Add New ${type}`}
              <Badge variant="outline" className="ml-auto bg-blue-900 text-blue-300 border-blue-700">
                {editingIndex !== null ? "Editing" : "New"}
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Title and Organization */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-300">
                  {labels.title}
                </label>
                <Input
                  placeholder={labels.titlePlaceholder}
                  {...register("title")}
                  className="h-11 bg-gray-700 border-gray-600 text-white placeholder-gray-400"
                />
                {errors.title && (
                  <div className="flex items-center gap-1 text-sm text-red-400">
                    <AlertCircle className="h-4 w-4" />
                    {errors.title.message}
                  </div>
                )}
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-300">
                  {labels.organization}
                </label>
                <Input
                  placeholder={labels.orgPlaceholder}
                  {...register("organization")}
                  className="h-11 bg-gray-700 border-gray-600 text-white placeholder-gray-400"
                />
                {errors.organization && (
                  <div className="flex items-center gap-1 text-sm text-red-400">
                    <AlertCircle className="h-4 w-4" />
                    {errors.organization.message}
                  </div>
                )}
              </div>
            </div>

            {/* Date Range - Only show for certain types */}
            {shouldShowDates && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-300 flex items-center gap-2">
                    <Calendar className="h-4 w-4" />
                    Start Date
                  </label>
                  <Input
                    type="month"
                    {...register("startDate")}
                    className="h-11 bg-gray-700 border-gray-600 text-white"
                  />
                  {errors.startDate && (
                    <div className="flex items-center gap-1 text-sm text-red-400">
                      <AlertCircle className="h-4 w-4" />
                      {errors.startDate.message}
                    </div>
                  )}
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-300 flex items-center gap-2">
                    <Calendar className="h-4 w-4" />
                    End Date
                  </label>
                  <Input
                    type="month"
                    {...register("endDate")}
                    disabled={current}
                    className="h-11 bg-gray-700 border-gray-600 text-white"
                  />
                  {errors.endDate && (
                    <div className="flex items-center gap-1 text-sm text-red-400">
                      <AlertCircle className="h-4 w-4" />
                      {errors.endDate.message}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Current Checkbox - Only show for certain types */}
            {shouldShowDates && (
              <div className="flex items-center space-x-2 p-3 bg-gray-700 rounded-lg">
                <input
                  type="checkbox"
                  id="current"
                  {...register("current")}
                  onChange={(e) => {
                    setValue("current", e.target.checked);
                    if (e.target.checked) {
                      setValue("endDate", "");
                    }
                  }}
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-500 rounded bg-gray-600"
                />
                <label htmlFor="current" className="text-sm font-medium text-gray-300">
                  This is my current {type.toLowerCase()}
                </label>
              </div>
            )}

            {/* Description - Only show for certain types */}
            {shouldShowDescription && (
              <div className="space-y-3">
                <label className="text-sm font-medium text-gray-300">
                  Description
                </label>
                <Textarea
                  placeholder={`Describe your ${type.toLowerCase()}. Include key achievements, responsibilities, and outcomes...`}
                  className="h-32 resize-none bg-gray-700 border-gray-600 text-white placeholder-gray-400"
                  {...register("description")}
                />
                {errors.description && (
                  <div className="flex items-center gap-1 text-sm text-red-400">
                    <AlertCircle className="h-4 w-4" />
                    {errors.description.message}
                  </div>
                )}
                
                {/* AI Improvement Button */}
                <div className="flex items-center justify-between">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={handleImproveDescription}
                    disabled={isImproving || !watch("description")}
                    className="text-blue-400 hover:text-blue-300 hover:bg-blue-900/20"
                  >
                    {isImproving ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        Improving...
                      </>
                    ) : (
                      <>
                        <Sparkles className="h-4 w-4 mr-2" />
                        Improve with AI
                      </>
                    )}
                  </Button>
                  <span className="text-xs text-gray-400">
                    {watch("description")?.length || 0} characters
                  </span>
                </div>
              </div>
            )}
          </CardContent>
          <CardFooter className="flex justify-end space-x-3">
            <Button
              type="button"
              variant="outline"
              onClick={handleCancel}
              className="bg-gray-700 border-gray-600 text-gray-300 hover:bg-gray-600"
            >
              Cancel
            </Button>
            <Button 
              type="button" 
              onClick={handleAdd}
              className="bg-blue-600 hover:bg-blue-700"
            >
              {editingIndex !== null ? (
                <>
                  <Save className="h-4 w-4 mr-2" />
                  Update {type}
                </>
              ) : (
                <>
                  <PlusCircle className="h-4 w-4 mr-2" />
                  Add {type}
                </>
              )}
            </Button>
          </CardFooter>
        </Card>
      )}

      {/* Add Button */}
      {!isAdding && (
        <Button
          className="w-full h-12 border-2 border-dashed border-gray-600 hover:border-gray-500 bg-gray-800 hover:bg-gray-700 text-gray-300 hover:text-gray-200"
          variant="outline"
          onClick={() => setIsAdding(true)}
        >
          <PlusCircle className="h-5 w-5 mr-2" />
          Add {type}
        </Button>
      )}
    </div>
  );
}
