import React, { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { sitesApi, CreateSitePayload } from '../api/sites';
import { useNavigate } from 'react-router-dom';

export const CreateSitePage = () => {
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [seoTitle, setSeoTitle] = useState('');
  const [seoDescription, setSeoDescription] = useState('');
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const createSiteMutation = useMutation({
    mutationFn: (data: CreateSitePayload) => sitesApi.createSite(data),
    onSuccess: (response) => {
      queryClient.invalidateQueries(['sites']); // Invalidate sites list to refetch
      alert(`Site '${response.data.name}' created successfully!`);
      navigate(`/sites/${response.data.id}`);
    },
    onError: (error: any) => {
      alert(error.response?.data?.message || 'Failed to create site.');
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createSiteMutation.mutate({ name, slug, seoTitle, seoDescription });
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100 p-4">
      <div className="bg-white p-8 rounded-lg shadow-md w-full max-w-md">
        <h2 className="text-2xl font-bold text-center text-gray-800 mb-6">Create New Site</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="name">
              Site Name
            </label>
            <input
              type="text"
              id="name"
              className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>
          <div>
            <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="slug">
              Site Slug (for URL, e.g., 'my-company')
            </label>
            <input
              type="text"
              id="slug"
              className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
              value={slug}
              onChange={(e) => setSlug(e.target.value.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, ''))}
              required
            />
          </div>
          <div>
            <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="seoTitle">
              SEO Title (Optional)
            </label>
            <input
              type="text"
              id="seoTitle"
              className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
              value={seoTitle}
              onChange={(e) => setSeoTitle(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="seoDescription">
              SEO Description (Optional)
            </label>
            <textarea
              id="seoDescription"
              className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
              value={seoDescription}
              onChange={(e) => setSeoDescription(e.target.value)}
            />
          </div>
          <button
            type="submit"
            className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded w-full focus:outline-none focus:shadow-outline"
            disabled={createSiteMutation.isLoading}
          >
            {createSiteMutation.isLoading ? 'Creating...' : 'Create Site'}
          </button>
        </form>
      </div>
    </div>
  );
};
