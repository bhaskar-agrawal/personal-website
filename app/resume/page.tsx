import { resumeData, reloadResumeData } from "@/data/resume";

// Reload data on server-side to get latest from JSON
if (typeof window === "undefined") {
  reloadResumeData();
}

export default function Resume() {
  return (
    <div className="space-y-8">
      <div className="space-y-4 text-center">
        <h1 className="text-4xl font-bold">Resume</h1>
        <p className="text-gray-600">
          View my resume on Google Drive
        </p>
        {resumeData.googleDriveLink && (
          <a
            href={resumeData.googleDriveLink}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block mt-6 px-6 py-3 bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition"
          >
            View Resume on Google Drive →
          </a>
        )}
      </div>
    </div>
  );
}

