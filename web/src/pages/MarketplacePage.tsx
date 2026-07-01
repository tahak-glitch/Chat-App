import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { fetchListings, fetchCategories } from '@/lib/marketplace';
import { EmptyState, Spinner } from '@/components/ui';

export function MarketplacePage() {
  const [search, setSearch] = useState('');
  const [categoryId, setCategoryId] = useState<string | undefined>();

  const { data: categories } = useQuery({
    queryKey: ['categories'],
    queryFn: fetchCategories,
  });

  const { data, isLoading, error } = useQuery({
    queryKey: ['listings', search, categoryId],
    queryFn: () => fetchListings({ search: search || undefined, categoryId }),
  });

  return (
    <div className="flex flex-1 flex-col">
      <header className="border-b border-border-light px-4 py-4 dark:border-border-dark">
        <h1 className="mb-3 text-2xl font-bold text-slate-900 dark:text-white">Marketplace</h1>
        <input
          type="search"
          placeholder="Search listings…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="mb-3 w-full rounded-input border border-border-light bg-white px-4 py-2 text-sm dark:border-border-dark dark:bg-surface-dark"
        />
        <div className="flex gap-2 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setCategoryId(undefined)}
            className={`shrink-0 rounded-full px-3 py-1 text-sm ${
              !categoryId ? 'bg-primary-600 text-white' : 'bg-slate-100 dark:bg-slate-800'
            }`}
          >
            All
          </button>
          {categories?.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setCategoryId(cat.id)}
              className={`shrink-0 rounded-full px-3 py-1 text-sm ${
                categoryId === cat.id ? 'bg-primary-600 text-white' : 'bg-slate-100 dark:bg-slate-800'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </header>

      {isLoading ? (
        <Spinner />
      ) : error ? (
        <EmptyState title="Failed to load listings" />
      ) : !data?.listings.length ? (
        <EmptyState title="No listings" description="Be the first to post something for sale." />
      ) : (
        <ul className="grid gap-4 p-4 sm:grid-cols-2">
          {data.listings.map((listing) => (
            <li key={listing.id}>
              <Link
                to={`/marketplace/${listing.id}`}
                className="block overflow-hidden rounded-card border border-border-light bg-white dark:border-border-dark dark:bg-surface-dark"
              >
                {listing.images?.[0]?.url && (
                  <img
                    src={listing.images[0].url}
                    alt={listing.title}
                    className="h-40 w-full object-cover"
                  />
                )}
                <div className="p-3">
                  <p className="font-semibold text-slate-900 dark:text-white">{listing.title}</p>
                  <p className="mt-1 text-primary-600 font-medium">
                    {listing.currency} {listing.price}
                  </p>
                  <p className="mt-1 text-sm text-slate-500">{listing.condition}</p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
