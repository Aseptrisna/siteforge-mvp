import { useQuery } from '@tanstack/react-query';
import { sitesApi } from '../api/sites';
import { Link } from 'react-router-dom';
import { Site } from '../types';

export const DashboardPage = () => {
  const { data: sites, isLoading, isError, error } = useQuery<Site[]>({
    queryKey: ['sites'],
    queryFn: sitesApi.getSites,
  });

  if (isLoading) {
    return <div className="text-center text-gray-700">Loading sites...</div>;
  }

  if (isError) {
    return <div className="text-center text-red-500">Error loading sites: {error?.message}</div>;
  }

  return (
    <div className="p-6 bg-white rounded-lg shadow-md">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-3xl font-bold text-gray-800">Your Sites</h2>
        <Link
          to="/sites/new"
          className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline"
        >
          Create New Site
        </Link>
      </div>

      {sites && sites.length === 0 ? (
        <p className="text-gray-600 text-center">You haven't created any sites yet. Click "Create New Site" to get started!</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {sites?.map((site) => (
            <div key={site.id} className="bg-gray-50 border border-gray-200 rounded-lg shadow-sm p-5">
              <h3 className="text-xl font-semibold text-gray-800 mb-2">{site.name}</h3>
              <p className="text-gray-600 text-sm mb-3">Slug: {site.slug}</p>
              <p className="text-gray-600 text-sm mb-3">
                Status: {site.isPublished ? <span className="text-green-600">Published</span> : <span className="text-yellow-600">Draft</span>}
              </p>
              {site.publishedUrl && (
                <p className="text-gray-600 text-sm mb-3">
                  URL: <a href={site.publishedUrl} target="_blank" rel="noopener noreferrer" className="text-blue-500 hover:underline">{site.publishedUrl}</a>
                </p>
              )}
              <div className="flex justify-end space-x-2 mt-4">
                <Link
                  to={`/sites/${site.id}`}
                  className="bg-purple-600 hover:bg-purple-700 text-white text-sm py-2 px-3 rounded"
                >
                  Edit Site
                </Link>
                {site.isPublished && site.publishedUrl && (
                    <a
                        href={site.publishedUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="bg-green-600 hover:bg-green-700 text-white text-sm py-2 px-3 rounded"
                    >
                        View Live
                    </a>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
