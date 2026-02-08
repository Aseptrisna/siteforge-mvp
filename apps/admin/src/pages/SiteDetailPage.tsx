import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { sitesApi } from '../api/sites';
import { Page, Site } from '../types';
import React, { useState } from 'react';
import { pagesApi } from '../api/pages'; // Will create this API module soon

export const SiteDetailPage = () => {
  const { siteId } = useParams<{ siteId: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  // State for editing site details
  const [isEditingSite, setIsEditingSite] = useState(false);
  const [siteName, setSiteName] = useState('');
  const [siteSlug, setSiteSlug] = useState('');
  const [seoTitle, setSeoTitle] = useState('');
  const [seoDescription, setSeoDescription] = useState('');

  // Fetch site details
  const { data: site, isLoading: isSiteLoading, isError: isSiteError, error: siteError } = useQuery<Site>({
    queryKey: ['site', siteId],
    queryFn: () => sitesApi.getSiteById(siteId!),
    enabled: !!siteId,
    onSuccess: (data) => {
      setSiteName(data.name);
      setSiteSlug(data.slug);
      setSeoTitle(data.seo?.title || '');
      setSeoDescription(data.seo?.description || '');
    },
  });

  // Fetch pages for this site (initially just to show count)
  const { data: pages, isLoading: isPagesLoading } = useQuery<Page[]>({
    queryKey: ['pages', siteId],
    queryFn: () => pagesApi.getPagesBySiteId(siteId!), // Assume getPagesBySiteId exists
    enabled: !!siteId,
  });

  // Mutation for updating site details
  const updateSiteMutation = useMutation({
    mutationFn: (data: Partial<Site>) => sitesApi.updateSite(siteId!, data),
    onSuccess: () => {
      queryClient.invalidateQueries(['site', siteId]);
      queryClient.invalidateQueries(['sites']);
      setIsEditingSite(false);
      alert('Site updated successfully!');
    },
    onError: (error: any) => {
      alert(error.response?.data?.message || 'Failed to update site.');
    },
  });

  // Mutation for publishing site
  const publishSiteMutation = useMutation({
    mutationFn: (id: string) => sitesApi.publishSite(id),
    onSuccess: () => {
      queryClient.invalidateQueries(['site', siteId]); // Refetch site to show updated publish status
      queryClient.invalidateQueries(['sites']); // Refetch site list
      alert('Site published successfully!');
    },
    onError: (error: any) => {
      alert(error.response?.data?.message || 'Failed to publish site.');
    },
  });

  // Mutation for deleting site
  const deleteSiteMutation = useMutation({
    mutationFn: (id: string) => sitesApi.deleteSite(id),
    onSuccess: () => {
      queryClient.invalidateQueries(['sites']);
      alert('Site deleted successfully!');
      navigate('/dashboard'); // Go back to dashboard after deletion
    },
    onError: (error: any) => {
      alert(error.response?.data?.message || 'Failed to delete site.');
    },
  });

  const handleUpdateSite = (e: React.FormEvent) => {
    e.preventDefault();
    updateSiteMutation.mutate({
      name: siteName,
      slug: siteSlug,
      seo: { title: seoTitle, description: seoDescription },
    });
  };

  const handleDeleteSite = () => {
    if (window.confirm('Are you sure you want to delete this site? This action cannot be undone.')) {
      deleteSiteMutation.mutate(siteId!);
    }
  };

  if (isSiteLoading) return <div className="text-center text-gray-700">Loading site details...</div>;
  if (isSiteError) return <div className="text-center text-red-500">Error: {siteError?.message}</div>;
  if (!site) return <div className="text-center text-gray-700">Site not found.</div>;

  return (
    <div className="p-6 bg-white rounded-lg shadow-md">
      <h2 className="text-3xl font-bold text-gray-800 mb-6">Site Details: {site.name}</h2>

      {isEditingSite ? (
        <form onSubmit={handleUpdateSite} className="space-y-4 mb-6 p-4 border rounded-lg bg-gray-50">
          <h3 className="text-xl font-semibold mb-3">Edit Site Information</h3>
          <div>
            <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="editName">
              Site Name
            </label>
            <input
              type="text"
              id="editName"
              className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
              value={siteName}
              onChange={(e) => setSiteName(e.target.value)}
              required
            />
          </div>
          <div>
            <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="editSlug">
              Site Slug
            </label>
            <input
              type="text"
              id="editSlug"
              className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
              value={siteSlug}
              onChange={(e) => setSiteSlug(e.target.value.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, ''))}
              required
            />
          </div>
          <div>
            <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="editSeoTitle">
              SEO Title
            </label>
            <input
              type="text"
              id="editSeoTitle"
              className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
              value={seoTitle}
              onChange={(e) => setSeoTitle(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="editSeoDescription">
              SEO Description
            </label>
            <textarea
              id="editSeoDescription"
              className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
              value={seoDescription}
              onChange={(e) => setSeoDescription(e.target.value)}
            />
          </div>
          <div className="flex justify-end space-x-2">
            <button
              type="button"
              onClick={() => setIsEditingSite(false)}
              className="bg-gray-500 hover:bg-gray-600 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline"
              disabled={updateSiteMutation.isLoading}
            >
              {updateSiteMutation.isLoading ? 'Updating...' : 'Save Changes'}
            </button>
          </div>
        </form>
      ) : (
        <div className="mb-6 p-4 border rounded-lg bg-gray-50">
          <p className="mb-2"><strong>Name:</strong> {site.name}</p>
          <p className="mb-2"><strong>Slug:</strong> {site.slug}</p>
          <p className="mb-2"><strong>Status:</strong> {site.isPublished ? <span className="text-green-600">Published</span> : <span className="text-yellow-600">Draft</span>}</p>
          {site.publishedUrl && <p className="mb-2"><strong>Published URL:</strong> <a href={site.publishedUrl} target="_blank" rel="noopener noreferrer" className="text-blue-500 hover:underline">{site.publishedUrl}</a></p>}
          <p className="mb-2"><strong>SEO Title:</strong> {site.seo?.title || 'N/A'}</p>
          <p className="mb-2"><strong>SEO Description:</strong> {site.seo?.description || 'N/A'}</p>
          <div className="flex space-x-2 mt-4">
            <button
              onClick={() => setIsEditingSite(true)}
              className="bg-purple-600 hover:bg-purple-700 text-white font-bold py-2 px-4 rounded"
            >
              Edit Site Info
            </button>
            <button
              onClick={() => publishSiteMutation.mutate(siteId!)}
              className="bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded"
              disabled={publishSiteMutation.isLoading}
            >
              {publishSiteMutation.isLoading ? 'Publishing...' : 'Publish Site'}
            </button>
            <button
              onClick={handleDeleteSite}
              className="bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded"
              disabled={deleteSiteMutation.isLoading}
            >
              Delete Site
            </button>
          </div>
        </div>
      )}

      <h3 className="text-2xl font-bold text-gray-800 mb-4">Pages ({pages?.length || 0})</h3>
      {isPagesLoading ? (
        <p className="text-gray-700">Loading pages...</p>
      ) : pages && pages.length > 0 ? (
        <ul className="list-disc pl-5">
          {pages.map((page) => (
            <li key={page.id} className="text-gray-700">
              Page Path: {page.path} ({page.sections.length} sections)
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-gray-600">No pages found for this site. You can add them here.</p>
      )}
      {/* TODO: Add button to create new page */}
    </div>
  );
};
