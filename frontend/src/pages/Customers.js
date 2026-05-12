import ContactPage from '../components/ContactPage';
import { getCustomers, createCustomer, updateCustomer, deleteCustomer } from '../api';

export default function Customers() {
  return (
    <ContactPage
      title="Customers"
      subtitle="Manage your customer accounts"
      entityName="customer"
      api={{ list: getCustomers, create: createCustomer, update: updateCustomer, remove: deleteCustomer }}
    />
  );
}
