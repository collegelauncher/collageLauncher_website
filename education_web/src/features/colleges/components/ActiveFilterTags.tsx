import { X, MapPin } from "lucide-react";

interface ActiveFilterTagsProps {
  selectedStudyModes: string[];
  selectedCourses: string[];
  selectedStreams: string[];
  selectedSpecializations: string[];
  selectedCountries: string[];
  selectedStates: string[];
  selectedDistricts: string[];
  selectedFees: string[];
  selectedExams: string[];
  selectedInstituteTypes: string[];
  selectedAccreditations: string[];
  onStudyModeRemove: (mode: string) => void;
  onCourseRemove: (course: string) => void;
  onStreamRemove: (stream: string) => void;
  onSpecializationRemove: (spec: string) => void;
  onCountryRemove: (country: string) => void;
  onStateRemove: (state: string) => void;
  onDistrictRemove: (district: string) => void;
  onFeesRemove: (fee: string) => void;
  onExamRemove: (exam: string) => void;
  onInstituteTypeRemove: (type: string) => void;
  onAccreditationRemove: (acc: string) => void;
}

export default function ActiveFilterTags({
  selectedStudyModes,
  selectedCourses,
  selectedStreams,
  selectedSpecializations,
  selectedCountries,
  selectedStates,
  selectedDistricts,
  selectedFees,
  selectedExams,
  selectedInstituteTypes,
  selectedAccreditations,
  onStudyModeRemove,
  onCourseRemove,
  onStreamRemove,
  onSpecializationRemove,
  onCountryRemove,
  onStateRemove,
  onDistrictRemove,
  onFeesRemove,
  onExamRemove,
  onInstituteTypeRemove,
  onAccreditationRemove,
}: ActiveFilterTagsProps) {
  const hasFilters =
    selectedStudyModes.length > 0 ||
    selectedCourses.length > 0 ||
    selectedStreams.length > 0 ||
    selectedSpecializations.length > 0 ||
    selectedCountries.length > 0 ||
    selectedStates.length > 0 ||
    selectedDistricts.length > 0 ||
    selectedFees.length > 0 ||
    selectedExams.length > 0 ||
    selectedInstituteTypes.length > 0 ||
    selectedAccreditations.length > 0;

  if (!hasFilters) return null;

  // Map fee range values to display labels
  const feeLabels: Record<string, string> = {
    "0-1": "Under ₹1 Lakh",
    "1-3": "₹1–3 Lakh",
    "3-5": "₹3–5 Lakh",
    "5-50": "Above ₹5 Lakh",
  };

  return (
    <div className="flex flex-wrap gap-2 mb-6">
      {selectedStudyModes.map(mode => (
        <span key={mode} className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-primary/5 text-primary rounded-full text-xs font-medium border border-primary/10">
          {mode} <X className="w-3 h-3 cursor-pointer" onClick={() => onStudyModeRemove(mode)} />
        </span>
      ))}

      {selectedCourses.map(course => (
        <span key={course} className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-accent/5 text-accent rounded-full text-xs font-medium border border-accent/10">
          {course} <X className="w-3 h-3 cursor-pointer" onClick={() => onCourseRemove(course)} />
        </span>
      ))}

      {selectedStreams.map(stream => (
        <span key={stream} className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-accent/5 text-accent rounded-full text-xs font-medium border border-accent/10">
          {stream} <X className="w-3 h-3 cursor-pointer" onClick={() => onStreamRemove(stream)} />
        </span>
      ))}

      {selectedSpecializations.map(spec => (
        <span key={spec} className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-green-50 text-green-600 rounded-full text-xs font-medium border border-green-100">
          {spec} <X className="w-3 h-3 cursor-pointer" onClick={() => onSpecializationRemove(spec)} />
        </span>
      ))}

      {selectedCountries.map(country => (
        <span key={country} className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-primary-50 text-primary rounded-full text-xs font-medium border border-primary-100">
          {country} <X className="w-3 h-3 cursor-pointer" onClick={() => onCountryRemove(country)} />
        </span>
      ))}

      {selectedStates.map(state => (
        <span key={state} className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-indigo-50 text-indigo-600 rounded-full text-xs font-medium border border-indigo-100">
          <MapPin className="w-3 h-3" /> {state}{" "}
          <X className="w-3 h-3 cursor-pointer" onClick={() => onStateRemove(state)} />
        </span>
      ))}

      {selectedDistricts.map(district => (
        <span key={district} className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-indigo-50 text-indigo-600 rounded-full text-xs font-medium border border-indigo-100">
          <MapPin className="w-3 h-3" /> {district}{" "}
          <X className="w-3 h-3 cursor-pointer" onClick={() => onDistrictRemove(district)} />
        </span>
      ))}

      {selectedFees.map(fee => (
        <span key={fee} className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-accent-light text-accent-hover rounded-full text-xs font-medium border border-accent-light">
          {feeLabels[fee] || fee} <X className="w-3 h-3 cursor-pointer" onClick={() => onFeesRemove(fee)} />
        </span>
      ))}

      {selectedExams.map(exam => (
        <span key={exam} className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-purple-50 text-purple-600 rounded-full text-xs font-medium border border-purple-100">
          {exam} <X className="w-3 h-3 cursor-pointer" onClick={() => onExamRemove(exam)} />
        </span>
      ))}

      {selectedInstituteTypes.map(type => (
        <span key={type} className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-yellow-50 text-yellow-600 rounded-full text-xs font-medium border border-yellow-100">
          {type} <X className="w-3 h-3 cursor-pointer" onClick={() => onInstituteTypeRemove(type)} />
        </span>
      ))}

      {selectedAccreditations.map(acc => (
        <span key={acc} className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-teal-50 text-teal-600 rounded-full text-xs font-medium border border-teal-100">
          {acc} <X className="w-3 h-3 cursor-pointer" onClick={() => onAccreditationRemove(acc)} />
        </span>
      ))}
    </div>
  );
}
