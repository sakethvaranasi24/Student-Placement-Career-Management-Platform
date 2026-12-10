import { useState } from 'react';
import { useNavigate, useParams, Link, useSearchParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import ApplicationForm from '../components/ApplicationForm';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import Toast from '../components/ui/Toast';
import useApiData from '../hooks/useApiData';
import { createApplication, updateApplication, getApplication } from '../services/dataService';

/** Handles both Add (/applications/new) and Edit (/applications/:id/edit). */
export default function ApplicationFormPage() {
  const { id } = useParams();
  const isEdit = !!id;
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [busy, setBusy] = useState(false);
  const [serverError, setServerError] = useState(null);
  const [toast, setToast] = useState(null);

  const existing = useApiData(isEdit ? () => getApplication(id) : () => Promise.resolve(null), [id]);
  const opportunityInitial = !isEdit && searchParams.get('opportunityId') ? {
    opportunityId: searchParams.get('opportunityId'),
    companyName: searchParams.get('companyName') || '',
    jobTitle: searchParams.get('jobTitle') || '',
    location: searchParams.get('location') || '',
    salary: searchParams.get('salary') || '',
    employmentType: searchParams.get('employmentType') || 'Job',
    requiredSkills: (searchParams.get('requiredSkills') || '').split(',').filter(Boolean),
    jobDescription: searchParams.get('description') || '',
  } : null;
  const requireResume = !isEdit && !!searchParams.get('opportunityId');

  const submit = async (payload, resumeFile) => {
    setBusy(true);
    setServerError(null);
    try {
      if (isEdit) await updateApplication(id, payload);
      else {
        const formData = new FormData();
        Object.entries(payload).forEach(([key, value]) => {
          if (key === 'resumeFile') return;
          if (value !== undefined && value !== null) {
            formData.append(key, Array.isArray(value) ? JSON.stringify(value) : String(value));
          }
        });
        if (resumeFile) formData.append('resume', resumeFile);
        await createApplication(formData);
      }
      setToast({ type: 'success', message: isEdit ? 'Application updated.' : 'Application created.' });
      navigate('/applications');
    } catch (e) {
      setServerError(e.message);
      setBusy(false);
    }
  };

  if (isEdit && existing.loading) return <LoadingSpinner fullPage />;
  if (isEdit && existing.error) return <div className="card"><p className="text-sm text-red-600">{existing.error}</p></div>;

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <Link to="/applications" className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-royal-600">
        <ArrowLeft className="h-4 w-4" /> Back to Applications
      </Link>
      <h2 className="text-xl font-bold text-slate-800">{isEdit ? 'Edit Application' : 'Add New Application'}</h2>
      {isEdit ? (
        <ApplicationForm initial={existing.data?.data} onSubmit={submit} submitLabel="Update Application" busy={busy} error={serverError} />
      ) : (
        <ApplicationForm initial={opportunityInitial} onSubmit={submit} submitLabel={requireResume ? 'Submit Application' : 'Save Application'} busy={busy} error={serverError} requireResume={requireResume} />
      )}
      <Toast {...toast} onClose={() => setToast(null)} />
    </div>
  );
}
