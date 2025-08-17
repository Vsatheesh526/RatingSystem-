import React, { useState, useEffect } from 'react';
import { Star } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { storesAPI, ratingsAPI } from '../../services/api';
import Layout from '../common/Layout';
import Card from '../common/Card';
import Table, { Column } from '../common/Table';
import Button from '../common/Button';
import RatingModal from './RatingModal';

interface Store {
  id: string;
  name: string;
  address: string;
  overallRating: number;
  userRating?: number;
  totalRatings: number;
}

const RatingDisplay: React.FC<{
  value?: number;
  iconColor?: string;
  showNotRated?: boolean;
}> = ({ value, iconColor = 'text-yellow-400', showNotRated = true }) => {
  if (value === undefined) {
    return showNotRated ? <span className="text-gray-400">Not rated</span> : null;
  }

  const numericValue = Number(value);
  const displayValue = isNaN(numericValue) ? 'N/A' : numericValue.toFixed(1);

  return (
    <div className="flex items-center">
      <Star className={`${iconColor} mr-1`} size={16} />
      <span className="font-medium">{displayValue}</span>
    </div>
  );
};

const StoreListings: React.FC = () => {
  const { user } = useAuth();
  const [stores, setStores] = useState<Store[]>([]);
  const [selectedStore, setSelectedStore] = useState<Store | null>(null);
  const [showRatingModal, setShowRatingModal] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchStores = async () => {
      try {
        setIsLoading(true);
        const storesData = await storesAPI.getAll();
        
        const formattedStores = storesData.map((store: any) => ({
          id: store.id.toString(),
          name: store.name,
          address: store.address,
          overallRating: Number(store.overall_rating) || 0,
          userRating: store.user_rating ? Number(store.user_rating) : undefined,
          totalRatings: Number(store.total_ratings) || 0,
        }));

        setStores(formattedStores);
        setError(null);
      } catch (err) {
        console.error('Error fetching stores:', err);
        setError('Failed to load stores. Please try again later.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchStores();
  }, []);

  const handleRatingSubmit = async (storeId: string, rating: number, comment?: string) => {
    try {
      await ratingsAPI.submit(storeId, rating, comment);
      
      setStores(prev =>
        prev.map(store => {
          if (store.id !== storeId) return store;

          const hasExistingRating = store.userRating !== undefined;
          const newTotalRatings = hasExistingRating ? store.totalRatings : store.totalRatings + 1;
          
          const newOverallRating = hasExistingRating 
            ? ((store.overallRating * store.totalRatings) - (store.userRating || 0) + rating) / store.totalRatings
            : ((store.overallRating * store.totalRatings) + rating) / newTotalRatings;

          return {
            ...store,
            userRating: rating,
            overallRating: Math.round(newOverallRating * 10) / 10,
            totalRatings: newTotalRatings,
          };
        })
      );
    } catch (err) {
      console.error('Error submitting rating:', err);
      alert(`Error submitting rating: ${err instanceof Error ? err.message : 'Unknown error'}`);
    }
  };

  const columns: Column<Store>[] = [
    {
      key: 'name',
      title: 'Store Name',
      sortable: true,
    },
    {
      key: 'address',
      title: 'Address',
      sortable: true,
    },
    {
      key: 'overallRating',
      title: 'Overall Rating',
      sortable: true,
      render: (value, row) => (
        <div className="flex items-center space-x-2">
          <RatingDisplay value={value} iconColor="text-yellow-400" showNotRated={false} />
          <span className="text-gray-500 text-sm">({row.totalRatings})</span>
        </div>
      ),
    },
    {
      key: 'userRating',
      title: 'Your Rating',
      render: (value) => <RatingDisplay value={value} iconColor="text-blue-400" />,
    },
    {
      key: 'actions',
      title: 'Actions',
      render: (_, row) => (
        <Button
          onClick={() => {
            setSelectedStore(row);
            setShowRatingModal(true);
          }}
          size="sm"
          variant={row.userRating ? 'secondary' : 'primary'}
        >
          {row.userRating ? 'Update Rating' : 'Rate Store'}
        </Button>
      ),
    },
  ];

  if (isLoading) {
    return (
      <Layout title="Store Listings">
        <Card title="All Stores">
          <div className="flex justify-center py-8">
            <span>Loading stores...</span>
          </div>
        </Card>
      </Layout>
    );
  }

  if (error) {
    return (
      <Layout title="Store Listings">
        <Card title="All Stores">
          <div className="text-red-500 p-4">{error}</div>
        </Card>
      </Layout>
    );
  }

  return (
    <Layout title="Store Listings">
      <Card title="All Stores" subtitle="Browse and rate stores in your area">
        <Table
          columns={columns}
          data={stores}
          searchable
          searchFields={['name', 'address']}
          pagination
          pageSize={10}
        />
      </Card>

      {showRatingModal && selectedStore && (
        <RatingModal
          store={selectedStore}
          currentRating={selectedStore.userRating}
          onClose={() => {
            setShowRatingModal(false);
            setSelectedStore(null);
          }}
          onSubmit={handleRatingSubmit}
        />
      )}
    </Layout>
  );
};

export default StoreListings;