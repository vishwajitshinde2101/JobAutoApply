/**
 * ======================== APPLICATION HISTORY PAGE ========================
 * Displays user's job application history with pagination
 * Fetches data from /api/job-results endpoint
 */

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { X } from 'lucide-react';

interface JobApplicationRecord {
    id: number;
    datetime: string;
    pageNumber: number;
    jobNumber: string;
    companyUrl: string;
    earlyApplicant: boolean;
    keySkillsMatch: boolean;
    locationMatch: boolean;
    experienceMatch: boolean;
    matchScore: number;
    matchScoreTotal: number;
    matchStatus: 'Good Match' | 'Poor Match';
    applyType: 'Direct Apply' | 'External Apply' | 'No Apply Button';
    createdAt: string;
}

interface ApiResponse {
    totalRecords: number;
    totalPages: number;
    currentPage: number;
    records: JobApplicationRecord[];
}

export default function ApplicationHistory() {
    const navigate = useNavigate();
    const [data, setData] = useState<ApiResponse | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [currentPage, setCurrentPage] = useState(1);
    const [limit] = useState(20);
    const [selectedApplication, setSelectedApplication] = useState<JobApplicationRecord | null>(null);

    // Fetch application history
    const fetchHistory = async (page: number) => {
        setLoading(true);
        setError(null);

        try {
            const token = localStorage.getItem('token');
            if (!token) {
                navigate('/auth');
                return;
            }

            const response = await fetch(
                `http://localhost:5000/api/job-results?page=${page}&limit=${limit}`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            if (response.status === 401) {
                localStorage.removeItem('token');
                navigate('/auth');
                return;
            }

            if (!response.ok) {
                throw new Error('Failed to fetch application history');
            }

            const result: ApiResponse = await response.json();
            setData(result);
            setCurrentPage(page);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'An error occurred');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchHistory(currentPage);
    }, []);

    // Handle ESC key to close modal
    useEffect(() => {
        const handleEscKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape' && selectedApplication) {
                setSelectedApplication(null);
            }
        };

        window.addEventListener('keydown', handleEscKey);
        return () => window.removeEventListener('keydown', handleEscKey);
    }, [selectedApplication]);

    const handlePageChange = (newPage: number) => {
        if (data && newPage >= 1 && newPage <= data.totalPages) {
            fetchHistory(newPage);
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    };

    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        return date.toLocaleString('en-IN', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    const formatBoolean = (value: boolean) => (value ? 'Yes' : 'No');

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900 text-white p-8">
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <div className="mb-8">
                    <button
                        onClick={() => navigate('/dashboard')}
                        className="mb-4 px-4 py-2 bg-purple-600 hover:bg-purple-700 rounded-lg transition-colors"
                    >
                        ← Back to Dashboard
                    </button>
                    <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
                        Application History
                    </h1>
                    {data && (
                        <p className="text-gray-400 mt-2">
                            Total Applications: {data.totalRecords} | Showing page {data.currentPage} of{' '}
                            {data.totalPages}
                        </p>
                    )}
                </div>

                {/* Loading State */}
                {loading && (
                    <div className="text-center py-12">
                        <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-purple-500"></div>
                        <p className="mt-4 text-gray-400">Loading application history...</p>
                    </div>
                )}

                {/* Error State */}
                {error && (
                    <div className="bg-red-900/20 border border-red-500 rounded-lg p-4 mb-6">
                        <p className="text-red-400">Error: {error}</p>
                    </div>
                )}

                {/* No Data State */}
                {!loading && !error && data && data.records.length === 0 && (
                    <div className="bg-gray-800/50 rounded-lg p-12 text-center">
                        <p className="text-gray-400 text-lg">No application history found.</p>
                        <p className="text-gray-500 mt-2">Run automation to start tracking your applications.</p>
                    </div>
                )}

                {/* Data Table */}
                {!loading && !error && data && data.records.length > 0 && (
                    <>
                        <div className="bg-gray-800/50 rounded-lg overflow-hidden shadow-xl">
                            <div className="overflow-x-auto">
                                <table className="w-full">
                                    <thead className="bg-purple-900/50">
                                        <tr>
                                            <th className="px-4 py-3 text-left text-sm font-semibold">Date & Time</th>
                                            <th className="px-4 py-3 text-left text-sm font-semibold">Page</th>
                                            <th className="px-4 py-3 text-left text-sm font-semibold">Job #</th>
                                            <th className="px-4 py-3 text-left text-sm font-semibold">Company URL</th>
                                            <th className="px-4 py-3 text-center text-sm font-semibold">Early</th>
                                            <th className="px-4 py-3 text-center text-sm font-semibold">Skills</th>
                                            <th className="px-4 py-3 text-center text-sm font-semibold">Location</th>
                                            <th className="px-4 py-3 text-center text-sm font-semibold">Exp</th>
                                            <th className="px-4 py-3 text-center text-sm font-semibold">Score</th>
                                            <th className="px-4 py-3 text-left text-sm font-semibold">Match Status</th>
                                            <th className="px-4 py-3 text-left text-sm font-semibold">Apply Type</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-700">
                                        {data.records.map((record) => (
                                            <tr
                                                key={record.id}
                                                onClick={() => setSelectedApplication(record)}
                                                className="hover:bg-purple-900/20 transition-colors cursor-pointer"
                                            >
                                                <td className="px-4 py-3 text-sm text-gray-300">
                                                    {formatDate(record.datetime)}
                                                </td>
                                                <td className="px-4 py-3 text-sm text-gray-300">
                                                    {record.pageNumber}
                                                </td>
                                                <td className="px-4 py-3 text-sm text-gray-300">
                                                    {record.jobNumber}
                                                </td>
                                                <td className="px-4 py-3 text-sm">
                                                    <a
                                                        href={record.companyUrl}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        onClick={(e) => e.stopPropagation()}
                                                        className="text-purple-400 hover:text-purple-300 underline truncate block max-w-xs"
                                                        title={record.companyUrl}
                                                    >
                                                        View Job
                                                    </a>
                                                </td>
                                                <td className="px-4 py-3 text-sm text-center">
                                                    <span
                                                        className={
                                                            record.earlyApplicant
                                                                ? 'text-green-400'
                                                                : 'text-gray-500'
                                                        }
                                                    >
                                                        {formatBoolean(record.earlyApplicant)}
                                                    </span>
                                                </td>
                                                <td className="px-4 py-3 text-sm text-center">
                                                    <span
                                                        className={
                                                            record.keySkillsMatch
                                                                ? 'text-green-400'
                                                                : 'text-gray-500'
                                                        }
                                                    >
                                                        {formatBoolean(record.keySkillsMatch)}
                                                    </span>
                                                </td>
                                                <td className="px-4 py-3 text-sm text-center">
                                                    <span
                                                        className={
                                                            record.locationMatch
                                                                ? 'text-green-400'
                                                                : 'text-gray-500'
                                                        }
                                                    >
                                                        {formatBoolean(record.locationMatch)}
                                                    </span>
                                                </td>
                                                <td className="px-4 py-3 text-sm text-center">
                                                    <span
                                                        className={
                                                            record.experienceMatch
                                                                ? 'text-green-400'
                                                                : 'text-gray-500'
                                                        }
                                                    >
                                                        {formatBoolean(record.experienceMatch)}
                                                    </span>
                                                </td>
                                                <td className="px-4 py-3 text-sm text-center">
                                                    <span className="font-semibold text-purple-300">
                                                        {record.matchScore}/{record.matchScoreTotal}
                                                    </span>
                                                </td>
                                                <td className="px-4 py-3 text-sm">
                                                    <span
                                                        className={`px-2 py-1 rounded-full text-xs font-semibold ${
                                                            record.matchStatus === 'Good Match'
                                                                ? 'bg-green-900/50 text-green-400'
                                                                : 'bg-red-900/50 text-red-400'
                                                        }`}
                                                    >
                                                        {record.matchStatus}
                                                    </span>
                                                </td>
                                                <td className="px-4 py-3 text-sm text-gray-300">
                                                    {record.applyType}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>

                        {/* Pagination Controls */}
                        <div className="mt-6 flex items-center justify-between">
                            <div className="text-gray-400 text-sm">
                                Showing {(data.currentPage - 1) * limit + 1} -{' '}
                                {Math.min(data.currentPage * limit, data.totalRecords)} of {data.totalRecords}{' '}
                                applications
                            </div>

                            <div className="flex gap-2">
                                {/* Previous Button */}
                                <button
                                    onClick={() => handlePageChange(currentPage - 1)}
                                    disabled={currentPage === 1}
                                    className={`px-4 py-2 rounded-lg transition-colors ${
                                        currentPage === 1
                                            ? 'bg-gray-700 text-gray-500 cursor-not-allowed'
                                            : 'bg-purple-600 hover:bg-purple-700 text-white'
                                    }`}
                                >
                                    ← Previous
                                </button>

                                {/* Page Numbers */}
                                <div className="flex gap-1">
                                    {Array.from({ length: Math.min(5, data.totalPages) }, (_, i) => {
                                        let pageNum;
                                        if (data.totalPages <= 5) {
                                            pageNum = i + 1;
                                        } else if (currentPage <= 3) {
                                            pageNum = i + 1;
                                        } else if (currentPage >= data.totalPages - 2) {
                                            pageNum = data.totalPages - 4 + i;
                                        } else {
                                            pageNum = currentPage - 2 + i;
                                        }

                                        return (
                                            <button
                                                key={pageNum}
                                                onClick={() => handlePageChange(pageNum)}
                                                className={`px-4 py-2 rounded-lg transition-colors ${
                                                    currentPage === pageNum
                                                        ? 'bg-purple-600 text-white'
                                                        : 'bg-gray-700 hover:bg-gray-600 text-gray-300'
                                                }`}
                                            >
                                                {pageNum}
                                            </button>
                                        );
                                    })}
                                </div>

                                {/* Next Button */}
                                <button
                                    onClick={() => handlePageChange(currentPage + 1)}
                                    disabled={currentPage === data.totalPages}
                                    className={`px-4 py-2 rounded-lg transition-colors ${
                                        currentPage === data.totalPages
                                            ? 'bg-gray-700 text-gray-500 cursor-not-allowed'
                                            : 'bg-purple-600 hover:bg-purple-700 text-white'
                                    }`}
                                >
                                    Next →
                                </button>
                            </div>
                        </div>
                    </>
                )}
            </div>

            {/* Application Detail Modal */}
            {selectedApplication && (
                <div
                    className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4"
                    onClick={() => setSelectedApplication(null)}
                >
                    <div
                        className="bg-gradient-to-br from-gray-800 via-purple-900/30 to-gray-800 rounded-xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto border border-purple-500/30"
                        onClick={(e) => e.stopPropagation()}
                    >
                        {/* Modal Header */}
                        <div className="sticky top-0 bg-purple-900/50 backdrop-blur-sm border-b border-purple-500/30 px-6 py-4 flex items-center justify-between">
                            <h2 className="text-2xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
                                Application Details
                            </h2>
                            <button
                                onClick={() => setSelectedApplication(null)}
                                className="p-2 hover:bg-purple-800/50 rounded-lg transition-colors"
                                aria-label="Close modal"
                            >
                                <X className="w-6 h-6 text-gray-300 hover:text-white" />
                            </button>
                        </div>

                        {/* Modal Content */}
                        <div className="p-6 space-y-6">
                            {/* Job Information Card */}
                            <div className="bg-gray-800/50 rounded-lg p-5 border border-purple-500/20">
                                <h3 className="text-lg font-semibold text-purple-300 mb-4 flex items-center gap-2">
                                    <span className="w-2 h-2 bg-purple-400 rounded-full"></span>
                                    Company Information
                                </h3>
                                <div>
                                    <p className="text-sm text-gray-400 mb-2">Job URL</p>
                                    <a
                                        href={selectedApplication.companyUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="text-purple-400 hover:text-purple-300 underline break-all text-base"
                                    >
                                        {selectedApplication.companyUrl}
                                    </a>
                                </div>
                            </div>

                            {/* Date & Time Card */}
                            <div className="bg-gray-800/50 rounded-lg p-5 border border-purple-500/20">
                                <h3 className="text-lg font-semibold text-purple-300 mb-4 flex items-center gap-2">
                                    <span className="w-2 h-2 bg-purple-400 rounded-full"></span>
                                    Application Date
                                </h3>
                                <div>
                                    <p className="text-white font-medium text-base">{formatDate(selectedApplication.datetime)}</p>
                                </div>
                            </div>

                            {/* Match Criteria Card */}
                            <div className="bg-gray-800/50 rounded-lg p-5 border border-purple-500/20">
                                <h3 className="text-lg font-semibold text-purple-300 mb-4 flex items-center gap-2">
                                    <span className="w-2 h-2 bg-purple-400 rounded-full"></span>
                                    Match Criteria
                                </h3>
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                    <div className="text-center">
                                        <p className="text-sm text-gray-400 mb-2">Early Applicant</p>
                                        <span
                                            className={`inline-block px-3 py-1 rounded-full text-sm font-semibold ${
                                                selectedApplication.earlyApplicant
                                                    ? 'bg-green-900/50 text-green-400'
                                                    : 'bg-gray-700 text-gray-400'
                                            }`}
                                        >
                                            {formatBoolean(selectedApplication.earlyApplicant)}
                                        </span>
                                    </div>
                                    <div className="text-center">
                                        <p className="text-sm text-gray-400 mb-2">Key Skills Match</p>
                                        <span
                                            className={`inline-block px-3 py-1 rounded-full text-sm font-semibold ${
                                                selectedApplication.keySkillsMatch
                                                    ? 'bg-green-900/50 text-green-400'
                                                    : 'bg-gray-700 text-gray-400'
                                            }`}
                                        >
                                            {formatBoolean(selectedApplication.keySkillsMatch)}
                                        </span>
                                    </div>
                                    <div className="text-center">
                                        <p className="text-sm text-gray-400 mb-2">Location Match</p>
                                        <span
                                            className={`inline-block px-3 py-1 rounded-full text-sm font-semibold ${
                                                selectedApplication.locationMatch
                                                    ? 'bg-green-900/50 text-green-400'
                                                    : 'bg-gray-700 text-gray-400'
                                            }`}
                                        >
                                            {formatBoolean(selectedApplication.locationMatch)}
                                        </span>
                                    </div>
                                    <div className="text-center">
                                        <p className="text-sm text-gray-400 mb-2">Experience Match</p>
                                        <span
                                            className={`inline-block px-3 py-1 rounded-full text-sm font-semibold ${
                                                selectedApplication.experienceMatch
                                                    ? 'bg-green-900/50 text-green-400'
                                                    : 'bg-gray-700 text-gray-400'
                                            }`}
                                        >
                                            {formatBoolean(selectedApplication.experienceMatch)}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            {/* Match Score & Status Card */}
                            <div className="bg-gray-800/50 rounded-lg p-5 border border-purple-500/20">
                                <h3 className="text-lg font-semibold text-purple-300 mb-4 flex items-center gap-2">
                                    <span className="w-2 h-2 bg-purple-400 rounded-full"></span>
                                    Match Score & Status
                                </h3>
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                    <div>
                                        <p className="text-sm text-gray-400 mb-1">Match Score</p>
                                        <p className="text-2xl font-bold text-purple-300">
                                            {selectedApplication.matchScore}/{selectedApplication.matchScoreTotal}
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-sm text-gray-400 mb-1">Match Status</p>
                                        <span
                                            className={`inline-block px-3 py-1 rounded-full text-sm font-semibold ${
                                                selectedApplication.matchStatus === 'Good Match'
                                                    ? 'bg-green-900/50 text-green-400'
                                                    : 'bg-red-900/50 text-red-400'
                                            }`}
                                        >
                                            {selectedApplication.matchStatus}
                                        </span>
                                    </div>
                                    <div>
                                        <p className="text-sm text-gray-400 mb-1">Apply Type</p>
                                        <span className="inline-block px-3 py-1 rounded-full text-sm font-semibold bg-blue-900/50 text-blue-400">
                                            {selectedApplication.applyType}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            {/* Action Button */}
                            <div className="flex justify-end pt-4">
                                <a
                                    href={selectedApplication.companyUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 rounded-lg font-semibold text-white transition-all shadow-lg hover:shadow-purple-500/50"
                                >
                                    View Job Posting →
                                </a>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
