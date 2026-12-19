
import { useCallback, useEffect, useState } from 'react'
import {
  Users,
  CalendarDays,
  CheckCircle2,
  XCircle,
  LoaderCircle,
  RefreshCw,
  ShieldCheck,
  ChevronLeft,
  ChevronRight,
  Mail,
  BriefcaseBusiness,
  ClipboardList,
} from 'lucide-react'

import api from '../../services/api.js'

function HostApplicationsPage() {
  const [applications, setApplications] = useState([])
  const [pagination, setPagination] = useState({
    currentPage: 1,
    pageSize: 10,
    totalApplications: 0,
    totalPages: 0,
  })

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')
  const [processingId, setProcessingId] = useState('')
  const [rejectingId, setRejectingId] = useState('')
  const [rejectionReason, setRejectionReason] = useState('')

  const fetchApplications = useCallback(async (page = 1) => {
    try {
      setLoading(true)
      setError('')

      const response = await api.get('/admin/host-applications', {
        params: { page, limit: 10 },
      })

      setApplications(response.data.applications || [])
      setPagination(response.data.pagination || {
        currentPage: page,
        pageSize: 10,
        totalApplications: 0,
        totalPages: 0,
      })
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Unable to load pending host applications.'
      )
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchApplications(1)
  }, [fetchApplications])

  const handleApprove = async (application) => {
    const applicantName = application.applicant?.name || 'this applicant'

    const confirmed = window.confirm(
      `Are you sure you want to approve the host application from ${applicantName}?`
    )

    if (!confirmed) return

    try {
      setProcessingId(application._id)
      setError('')
      setSuccessMessage('')

      await api.patch(
        `/admin/host-applications/${application._id}/approve`
      )

      setSuccessMessage(
        `${applicantName}'s host application has been approved.`
      )

      setRejectingId('')
      setRejectionReason('')

      await fetchApplications(pagination.currentPage)
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Unable to approve this host application.'
      )
    } finally {
      setProcessingId('')
    }
  }

  const handleReject = async (application) => {
    const reason = rejectionReason.trim()

    if (reason.length < 10) {
      setError('Rejection reason must contain at least 10 characters.')
      return
    }

    if (reason.length > 1000) {
      setError('Rejection reason cannot exceed 1000 characters.')
      return
    }

    try {
      setProcessingId(application._id)
      setError('')
      setSuccessMessage('')

      await api.patch(
        `/admin/host-applications/${application._id}/reject`,
        { rejectionReason: reason }
      )

      setSuccessMessage(
        `${application.applicant?.name || 'Applicant'}'s host application has been rejected.`
      )

      setRejectingId('')
      setRejectionReason('')

      await fetchApplications(pagination.currentPage)
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Unable to reject this host application.'
      )
    } finally {
      setProcessingId('')
    }
  }

  const formatDate = (date) => {
    if (!date) return 'Date unavailable'

    return new Date(date).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    })
  }

  const formatLabel = (value) => {
    if (!value) return 'Not specified'

    return value
      .replaceAll('_', ' ')
      .replace(/\b\w/g, (character) => character.toUpperCase())
  }

  return (
    <div className="min-h-screen bg-[#121416] text-[#F5F3EF]">
      <main className="mx-auto max-w-7xl px-5 pb-20 pt-32 lg:px-8">
        {/* PAGE HEADER */}
        <div className="mb-10 flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
          <div>
            <p className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#D6A66A]">
              <ShieldCheck size={15} />
              Administration
            </p>

            <h1 className="text-3xl font-semibold sm:text-4xl">
              Host applications
            </h1>

            <p className="mt-3 max-w-xl text-sm leading-7 text-[#A7AAAC]">
              Review applications from users who want to become hosts.
              Approve eligible applicants or provide a reason for rejection.
            </p>
          </div>

          <button
            type="button"
            onClick={() => fetchApplications(pagination.currentPage)}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-[#191D20] px-5 py-3 text-sm font-semibold transition hover:bg-[#202427] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <RefreshCw
              size={17}
              className={loading ? 'animate-spin' : ''}
            />
            Refresh
          </button>
        </div>

        {/* SUMMARY */}
        <div className="mb-10 grid gap-5 sm:grid-cols-2">
          <div className="rounded-2xl border border-white/10 bg-[#191D20] p-6">
            <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-[#D6A66A]/10 text-[#D6A66A]">
              <Users size={21} />
            </div>

            <p className="text-sm text-[#A7AAAC]">
              Total pending applications
            </p>

            <p className="mt-2 text-3xl font-semibold">
              {loading ? '—' : pagination.totalApplications}
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#191D20] p-6">
            <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-yellow-500/10 text-yellow-400">
              <ClipboardList size={21} />
            </div>

            <p className="text-sm text-[#A7AAAC]">
              Applications on this page
            </p>

            <p className="mt-2 text-3xl font-semibold">
              {loading ? '—' : applications.length}
            </p>
          </div>
        </div>

        {/* MESSAGES */}
        {error && (
          <div className="mb-6 rounded-xl border border-red-500/20 bg-red-500/5 p-4">
            <p className="text-sm text-red-400">{error}</p>
          </div>
        )}

        {successMessage && (
          <div className="mb-6 rounded-xl border border-green-500/20 bg-green-500/5 p-4">
            <p className="text-sm text-green-400">{successMessage}</p>
          </div>
        )}

        {/* APPLICATION LIST */}
        <section>
          <div className="mb-6">
            <h2 className="text-xl font-semibold">Pending applications</h2>
            <p className="mt-1 text-sm text-[#A7AAAC]">
              Check applicant information and hosting details before making a decision.
            </p>
          </div>

          {loading && (
            <div className="flex min-h-56 items-center justify-center rounded-2xl border border-white/10 bg-[#191D20]">
              <div className="text-center">
                <LoaderCircle
                  size={30}
                  className="mx-auto animate-spin text-[#D6A66A]"
                />
                <p className="mt-4 text-sm text-[#A7AAAC]">
                  Loading host applications...
                </p>
              </div>
            </div>
          )}

          {!loading && !error && applications.length === 0 && (
            <div className="rounded-2xl border border-white/10 bg-[#191D20] px-6 py-16 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#D6A66A]/10 text-[#D6A66A]">
                <CheckCircle2 size={30} />
              </div>

              <h3 className="mt-6 text-xl font-semibold">
                All caught up!
              </h3>

              <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-[#A7AAAC]">
                There are currently no host applications waiting for review.
                New applications will appear here.
              </p>

              <button
                type="button"
                onClick={() => fetchApplications(1)}
                className="mt-7 inline-flex items-center gap-2 rounded-xl bg-[#D6A66A] px-5 py-3 text-sm font-semibold text-[#121416] transition hover:bg-[#e5b87e]"
              >
                <RefreshCw size={16} />
                Check again
              </button>
            </div>
          )}

          {!loading && applications.length > 0 && (
            <div className="grid gap-6">
              {applications.map((application) => {
                const isProcessing = processingId === application._id
                const applicant = application.applicant

                return (
                  <article
                    key={application._id}
                    className="rounded-2xl border border-white/10 bg-[#191D20] p-6 sm:p-8"
                  >
                    <div className="flex flex-col justify-between gap-4 sm:flex-row">
                      <div>
                        <span className="inline-flex items-center gap-2 rounded-full border border-yellow-500/20 bg-yellow-500/5 px-3 py-1 text-xs font-medium text-yellow-400">
                          Pending review
                        </span>

                        <h3 className="mt-4 text-2xl font-semibold">
                          {applicant?.name || 'Unknown applicant'}
                        </h3>

                        <p className="mt-2 flex items-center gap-2 text-sm text-[#A7AAAC]">
                          <Mail size={15} />
                          {applicant?.email || 'Email unavailable'}
                        </p>
                      </div>

                      <p className="flex items-center gap-2 text-xs text-[#A7AAAC]">
                        <CalendarDays size={14} />
                        Submitted {formatDate(application.createdAt)}
                      </p>
                    </div>

                    <div className="mt-6 grid gap-5 border-y border-white/10 py-5 sm:grid-cols-2">
                      <div>
                        <p className="text-xs text-[#777B7D]">
                          Hosting type
                        </p>
                        <p className="mt-2 flex items-center gap-2 text-sm font-medium">
                          <BriefcaseBusiness
                            size={16}
                            className="text-[#D6A66A]"
                          />
                          {formatLabel(application.hostingType)}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-[#777B7D]">
                          Previous hosting experience
                        </p>
                        <p className="mt-2 text-sm leading-6 text-[#F5F3EF]">
                          {application.experience?.trim() ||
                            'No previous experience provided.'}
                        </p>
                      </div>
                    </div>

                    <div className="mt-6">
                      <p className="text-xs font-medium uppercase tracking-wider text-[#D6A66A]">
                        Application description
                      </p>
                      <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-[#A7AAAC]">
                        {application.description || 'No description provided.'}
                      </p>
                    </div>

                    <div className="mt-6 flex flex-wrap gap-3">
                      <button
                        type="button"
                        onClick={() => handleApprove(application)}
                        disabled={isProcessing}
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#D6A66A] px-5 py-3 text-sm font-semibold text-[#121416] transition hover:bg-[#e5b87e] disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {isProcessing ? (
                          <LoaderCircle size={17} className="animate-spin" />
                        ) : (
                          <CheckCircle2 size={17} />
                        )}
                        Approve application
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setRejectingId(
                            rejectingId === application._id
                              ? ''
                              : application._id
                          )
                          setRejectionReason('')
                          setError('')
                        }}
                        disabled={isProcessing}
                        className="inline-flex items-center justify-center gap-2 rounded-xl border border-red-500/30 bg-red-500/5 px-5 py-3 text-sm font-semibold text-red-400 transition hover:bg-red-500/10 disabled:opacity-50"
                      >
                        <XCircle size={17} />
                        Reject application
                      </button>
                    </div>

                    {rejectingId === application._id && (
                      <div className="mt-6 rounded-xl border border-red-500/20 bg-red-500/5 p-5">
                        <h4 className="text-sm font-semibold text-[#F5F3EF]">
                          Rejection reason
                        </h4>

                        <p className="mt-2 text-xs leading-6 text-[#A7AAAC]">
                          Explain why this application cannot be approved.
                          The applicant will be able to see this reason.
                        </p>

                        <textarea
                          value={rejectionReason}
                          onChange={(event) =>
                            setRejectionReason(event.target.value)
                          }
                          rows={4}
                          maxLength={1000}
                          placeholder="Enter a reason (minimum 10 characters)..."
                          className="mt-4 w-full resize-y rounded-xl border border-white/10 bg-[#121416] p-4 text-sm text-[#F5F3EF] outline-none transition placeholder:text-[#777B7D] focus:border-[#D6A66A]"
                        />

                        <div className="mt-2 flex justify-between text-xs text-[#777B7D]">
                          <span>Minimum 10 characters</span>
                          <span>{rejectionReason.length}/1000</span>
                        </div>

                        <div className="mt-4 flex flex-wrap gap-3">
                          <button
                            type="button"
                            onClick={() => handleReject(application)}
                            disabled={isProcessing}
                            className="inline-flex items-center gap-2 rounded-xl bg-red-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-red-400 disabled:opacity-50"
                          >
                            {isProcessing ? (
                              <LoaderCircle size={16} className="animate-spin" />
                            ) : (
                              <XCircle size={16} />
                            )}
                            Confirm rejection
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              setRejectingId('')
                              setRejectionReason('')
                              setError('')
                            }}
                            disabled={isProcessing}
                            className="rounded-xl border border-white/10 px-5 py-3 text-sm font-semibold text-[#A7AAAC] transition hover:bg-white/5"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    )}
                  </article>
                )
              })}
            </div>
          )}

          {/* PAGINATION */}
          {!loading && applications.length > 0 && (
            <div className="mt-8 flex flex-col items-center justify-between gap-4 sm:flex-row">
              <p className="text-sm text-[#A7AAAC]">
                Page {pagination.currentPage} of{' '}
                {Math.max(pagination.totalPages, 1)}
                {' · '}
                {pagination.totalApplications} pending applications
              </p>

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() =>
                    fetchApplications(pagination.currentPage - 1)
                  }
                  disabled={loading || pagination.currentPage <= 1}
                  className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-[#191D20] px-4 py-2.5 text-sm transition hover:bg-[#202427] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft size={16} />
                  Previous
                </button>

                <button
                  type="button"
                  onClick={() =>
                    fetchApplications(pagination.currentPage + 1)
                  }
                  disabled={
                    loading ||
                    pagination.currentPage >= pagination.totalPages
                  }
                  className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-[#191D20] px-4 py-2.5 text-sm transition hover:bg-[#202427] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>
          )}
        </section>
      </main>
    </div>
  )
}

export default HostApplicationsPage
