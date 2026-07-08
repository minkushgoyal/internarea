import { API_URL } from '@/config/api';
import axios from 'axios';
import React, { useEffect, useState } from 'react'
import { 
  Briefcase, 
  Mail, 
  Send,
  Users,
  BarChart,
  Settings,
  Loader2
} from 'lucide-react';
import Link from 'next/link';
const index = () => {
    const [counts, setCounts] = useState({
      applications: 0,
      jobs: 0,
      internships: 0,
      users: 0,
    });
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
      const fetchCounts = async () => {
        try {
          setIsLoading(true);
          setError("");
          const [applicationsRes, jobsRes, internshipsRes] = await Promise.all([
            axios.get(`${API_URL}/application`),
            axios.get(`${API_URL}/job`),
            axios.get(`${API_URL}/internship`),
          ]);

          const applications = Array.isArray(applicationsRes.data) ? applicationsRes.data : [];
          const uniqueUsers = new Set(
            applications
              .map((application: any) => application.user?.email || application.user?.name)
              .filter(Boolean)
          );

          setCounts({
            applications: applications.length,
            jobs: Array.isArray(jobsRes.data) ? jobsRes.data.length : 0,
            internships: Array.isArray(internshipsRes.data) ? internshipsRes.data.length : 0,
            users: uniqueUsers.size,
          });
        } catch (error) {
          console.error(error);
          setError("Unable to load dashboard stats.");
        } finally {
          setIsLoading(false);
        }
      };

      fetchCounts();
    }, []);

    const stats = [
        { label: 'Total Applications', value: counts.applications, change: 'Live', changeType: 'positive' },
        { label: 'Active Jobs', value: counts.jobs, change: 'Live', changeType: 'positive' },
        { label: 'Active Internships', value: counts.internships, change: 'Live', changeType: 'positive' },
        { label: 'Known Users', value: counts.users, change: 'From applications', changeType: 'positive' },
      ];
    
      const menuItems = [
        {
          title: 'View Applications',
          description: 'View and manage all applications from candidates',
          icon: Mail,
          link: '/applications',
          color: 'bg-blue-600',
        },
        {
          title: 'Post Job',
          description: 'Create and publish new job opportunities',
          icon: Briefcase,
          link: '/postJob',
          color: 'bg-green-600',
        },
        {
          title: 'Post Internship',
          description: 'Create and manage internship positions',
          icon: Send,
          link: '/postInternship',
          color: 'bg-purple-600',
        },
        {
          title: 'Manage Users',
          description: 'View and manage user accounts',
          icon: Users,
          link: '/users',
          color: 'bg-orange-600',
        },
        {
          title: 'Analytics',
          description: 'View detailed reports and statistics',
          icon: BarChart,
          link: '/analytics',
          color: 'bg-red-600',
        },
        {
          title: 'Settings',
          description: 'Configure system preferences',
          icon: Settings,
          link: '/settings',
          color: 'bg-gray-600',
        },
      ];
  return (
    <div className="min-h-screen bg-gray-50 py-8">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
        <p className="mt-1 text-sm text-gray-500">
          Manage your jobs, internships, and applications
        </p>
      </div>

      {/* Stats */}
      {error && (
        <div className="mb-6 bg-red-50 border border-red-100 text-red-700 rounded-lg p-4">
          {error}
        </div>
      )}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4 mb-8">
        {stats.map((stat, index) => (
          <div
            key={index}
            className="bg-white overflow-hidden shadow rounded-lg"
          >
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-500 truncate">
                    {stat.label}
                  </p>
                  <p className="mt-1 text-3xl font-semibold text-gray-900">
                    {isLoading ? (
                      <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
                    ) : (
                      stat.value
                    )}
                  </p>
                </div>
                <div className={`${
                  stat.changeType === 'positive' ? 'text-green-600' : 'text-red-600'
                }`}>
                  {stat.change}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Menu Grid */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {menuItems.map((item, index) => (
          <Link
            key={index}
            href={item.link}
            className="block bg-white overflow-hidden shadow-sm rounded-lg hover:shadow-md transition-shadow duration-200"
          >
            <div className="p-6">
              <div className="flex items-center">
                <div className={`${item.color} p-3 rounded-lg`}>
                  <item.icon className="h-6 w-6 text-white" />
                </div>
                <div className="ml-4">
                  <h3 className="text-lg font-medium text-gray-900">
                    {item.title}
                  </h3>
                  <p className="mt-1 text-sm text-gray-500">
                    {item.description}
                  </p>
                </div>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  </div>
  )
}

export default index
