import React, { useState } from 'react';
import { X, CheckCircle } from 'lucide-react';
import { validateForm, validationRules } from '../../utils/validation';
import Input from '../common/Input';
import Button from '../common/Button';

interface AddStoreModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (storeData: any) => void;
}

const AddStoreModal: React.FC<AddStoreModalProps> = ({ isOpen, onClose, onAdd }) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    address: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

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
      await onAdd(formData);
      setShowSuccess(true);
      // Reset form
      setFormData({
        name: '',
        email: '',
        address: '',
      });
    } catch (error) {
      console.error('Error adding store:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    setShowSuccess(false);
    setFormData({
      name: '',
      email: '',
      address: '',
    });
    onClose();
  };

  if (!isOpen) return null;

  if (showSuccess) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
        <div className="bg-white rounded-lg max-w-md w-full">
          <div className="flex justify-between items-center p-6 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-green-600">Store Created Successfully!</h3>
            <button
              onClick={handleClose}
              className="text-gray-400 hover:text-gray-600"
            >
              <X size={24} />
            </button>
          </div>

          <div className="p-6">
            <div className="flex items-center mb-4">
              <CheckCircle className="text-green-500 mr-2" size={24} />
              <span className="text-green-700 font-medium">New store has been created</span>
            </div>
            
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
              <h4 className="font-semibold text-blue-800 mb-2">Store Details:</h4>
              <div className="space-y-2 text-sm">
                <div>
                  <span className="font-medium text-blue-700">Store Name:</span>
                  <span className="ml-2 text-blue-600">{formData.name}</span>
                </div>
                <div>
                  <span className="font-medium text-blue-700">Store Email:</span>
                  <span className="ml-2 text-blue-600">{formData.email}</span>
                </div>
                <div>
                  <span className="font-medium text-blue-700">Store Address:</span>
                  <span className="ml-2 text-blue-600">{formData.address}</span>
                </div>
              </div>
            </div>

            <div className="flex justify-end">
              <Button onClick={handleClose} variant="secondary">
                Close
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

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
            label="Store Email"
            type="email"
            value={formData.email}
            onChange={(value) => handleInputChange('email', value)}
            error={errors.email}
            placeholder="Enter store email address"
            required
          />

          <Input
            label="Store Address"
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
