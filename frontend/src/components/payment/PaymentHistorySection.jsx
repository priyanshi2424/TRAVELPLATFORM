
import { useEffect, useState } from 'react'
import {
  Wallet,
  CheckCircle2,
  XCircle,
  LoaderCircle,
  RefreshCw,
  CalendarDays,
  Receipt,
} from 'lucide-react'

import api from '../../services/api.js'

function PaymentHistorySection() {
  const [payments, setPayments] = useState([])
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
  })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  async function fetchPayments(page = 1) {
    setLoading(true)
    setError('')

    try {
      const response = await api.get('/users/payments', {
        params: {
          page,
          limit: 10,
        },
      })

      setPayments(response.data.payments || [])
      setPagination(response.data.pagination || {
        currentPage: page,
        totalPages: 1,
      })
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Unable to load payment history. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchPayments(1)
  }, [])

  function formatDate(date) {
    if (!date) return 'Date unavailable'

    return new Date(date).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    })
  }

  function formatAmount(amount, currency = 'INR') {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency,
      maximumFractionDigits: 2,
    }).format(amount)
  }

  return (
    <div>
      <div className="mb-7">
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#D6A66A]">
          Your transactions
        </p>

        <h2 className="text-2xl font-semibold">
          Payment History
        </h2>

        <p className="mt-2 text-sm leading-7 text-[#A7AAAC]">
          View your simulated payment transactions and booking references.
        </p>
      </div>

      <div className="mb-6 rounded-xl border border-[#D6A66A]/20 bg-[#D6A66A]/5 px-4 py-3 text-sm text-[#D6B98F]">
        Demo payment history only. No real money has been charged.
      </div>

      {loading ? (
        <div className="flex min-h-52 items-center justify-center rounded-2xl border border-white/10 bg-[#191D20]">
          <LoaderCircle
            size={28}
            className="animate-spin text-[#D6A66A]"
          />
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-red-500/20 bg-[#191D20] p-8 text-center">
          <p className="text-sm text-red-400">{error}</p>

          <button
            type="button"
            onClick={() => fetchPayments(pagination.currentPage || 1)}
            className="mt-5 inline-flex items-center gap-2 rounded-xl border border-white/10 px-5 py-3 text-sm text-[#F5F3EF] hover:bg-white/5"
          >
            <RefreshCw size={16} />
            Try again
          </button>
        </div>
      ) : payments.length === 0 ? (
        <div className="rounded-2xl border border-white/10 bg-[#191D20] px-5 py-16 text-center">
          <Wallet
            size={36}
            className="mx-auto mb-4 text-[#D6A66A]"
          />

          <h3 className="text-lg font-semibold">
            No payment records yet
          </h3>

          <p className="mx-auto mt-2 max-w-md text-sm leading-7 text-[#A7AAAC]">
            Your simulated payment transactions will appear here after you make a booking payment.
          </p>
        </div>
      ) : (
        <>
          <div className="space-y-4">
            {payments.map((payment) => {
              const successful = payment.status === 'successful'

              return (
                <div
                  key={payment._id}
                  className="rounded-2xl border border-white/10 bg-[#191D20] p-5 sm:p-6"
                >
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                    <div className="flex items-start gap-3">
                      <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
                        successful
                          ? 'bg-green-500/10 text-green-400'
                          : 'bg-red-500/10 text-red-400'
                      }`}>
                        {successful ? (
                          <CheckCircle2 size={21} />
                        ) : (
                          <XCircle size={21} />
                        )}
                      </div>

                      <div>
                        <h3 className="font-semibold">
                          Simulated payment
                        </h3>

                        <p className="mt-1 text-xs text-[#A7AAAC]">
                          {formatDate(payment.createdAt)}
                        </p>

                        <span className={`mt-3 inline-flex rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                          successful
                            ? 'bg-green-500/10 text-green-400'
                            : 'bg-red-500/10 text-red-400'
                        }`}>
                          {payment.status}
                        </span>
                      </div>
                    </div>

                    <p className="text-xl font-semibold text-[#D6A66A]">
                      {formatAmount(payment.amount, payment.currency)}
                    </p>
                  </div>

                  <div className="mt-5 grid gap-4 border-t border-white/10 pt-5 text-sm sm:grid-cols-2">
                    <div>
                      <p className="text-xs text-[#777B7D]">
                        Payment reference
                      </p>
                      <p className="mt-1 break-all text-[#D9D7D2]">
                        {payment.paymentReference}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-[#777B7D]">
                        Transaction reference
                      </p>
                      <p className="mt-1 break-all text-[#D9D7D2]">
                        {payment.transactionReference || 'Not available'}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-[#777B7D]">
                        Booking reference
                      </p>
                      <p className="mt-1 break-all text-[#D9D7D2]">
                        {payment.booking?.bookingReference || 'Not available'}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-[#777B7D]">
                        Booking status
                      </p>
                      <p className="mt-1 capitalize text-[#D9D7D2]">
                        {payment.booking?.status || 'Not available'}
                      </p>
                    </div>
                  </div>

                  {payment.description && (
                    <p className="mt-4 text-xs leading-6 text-[#777B7D]">
                      {payment.description}
                    </p>
                  )}
                </div>
              )
            })}
          </div>

          {pagination.totalPages > 1 && (
            <div className="mt-6 flex items-center justify-between gap-4">
              <button
                type="button"
                disabled={pagination.currentPage <= 1}
                onClick={() => fetchPayments(pagination.currentPage - 1)}
                className="rounded-xl border border-white/10 px-4 py-2.5 text-sm text-[#F5F3EF] hover:bg-white/5 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Previous
              </button>

              <p className="text-xs text-[#A7AAAC]">
                Page {pagination.currentPage} of {pagination.totalPages}
              </p>

              <button
                type="button"
                disabled={pagination.currentPage >= pagination.totalPages}
                onClick={() => fetchPayments(pagination.currentPage + 1)}
                className="rounded-xl border border-white/10 px-4 py-2.5 text-sm text-[#F5F3EF] hover:bg-white/5 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  )
}

export default PaymentHistorySection
