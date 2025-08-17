import React, { useState } from 'react';
import { X } from 'lucide-react';
import { validateForm, validationRules } from '../../utils/validation';
import Input from '../common/Input';
import Button from '../common/Button';

interface AddStoreModalProps {
  onClose: () => void;
  onAdd: (storeData: any) => void;
}

const AddStoreModal: React.FC<AddStoreModalProps> = ({ onClose, onAdd }) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    address: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(false);

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const validationErrors = validateForm(formData, {
      name: validationRules.name,
      email: validationRules.email,
      address: validationRules.address,
    });

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setIsLoading(true);
    
    try {
      // Mock API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      onAdd(formData);
      onClose();
    } catch (error) {
      console.error('Error adding store:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg max-w-md w-full max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center p-6 border-b border-gray-200">
          <h3 className="text-lg font-semibold">Add New Store</h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <X size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6">
          <Input
            label="Store Name"
            value={formData.name}
            onChange={(value) => handleInputChange('name', value)}
            error={errors.name}
            placeholder="Enter store name (10-15 characters)"
            required
          />

          <Input
            label="Email Address"
            type="email"
            value={formData.email}
            onChange={(value) => handleInputChange('email', value)}
            error={errors.email}
            placeholder="Enter store email address"
            required
          />

          <Input
            label="Address"
            value={formData.address}
            onChange={(value) => handleInputChange('address', value)}
            error={errors.address}
            placeholder="Enter store address (max 400 characters)"
            required
          />

          <div className="flex justify-end space-x-3">
            <Button onClick={onClose} variant="secondary">
              Cancel
            </Button>
            <Button type="submit" loading={isLoading}>
              Add Store
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddStoreModal;