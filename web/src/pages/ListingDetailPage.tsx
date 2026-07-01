import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { fetchListing } from '@/lib/marketplace';
import { Spinner } from '@/components/ui';

export function ListingDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { data: listing, isLoading, error } = useQuery({
    queryKey: ['listing', id],
    queryFn: () => fetchListing(id!),
    enabled: !!id,
  });

  if (isLoading) return <Spinner />;
  if (error || !listing) {
    return (
      <div className="p-4">
        <p>Listing not found</p>
        <Link to="/marketplace">Back</Link>
      </div>
    );
  }

  return (
    <div className="flex flex-1 flex-col">
      <header className="border-b border-border-light px-4 py-3 dark:border-border-dark">
        <Link to="/marketplace" className="text-primary-600">← Marketplace</Link>
      </header>
      <div className="p-4">
        {listing.images?.[0]?.url && (
          <img
            src={listing.images[0].url}
            alt={listing.title}
            className="mb-4 h-64 w-full rounded-card object-cover"
          />
        )}
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">{listing.title}</h1>
        <p className="mt-2 text-xl font-semibold text-primary-600">
          {listing.currency} {listing.price}
        </p>
        <p className="mt-4 text-slate-600 dark:text-slate-300">{listing.description}</p>
        <p className="mt-4 text-sm text-slate-500">
          Seller: {listing.seller?.name} · {listing.condition}
        </p>
      </div>
    </div>
  );
}
