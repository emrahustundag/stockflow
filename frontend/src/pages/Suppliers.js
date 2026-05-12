import ContactPage from '../components/ContactPage';
import { getSuppliers, createSupplier, updateSupplier, deleteSupplier } from '../api';

export default function Suppliers() {
  return (
    <ContactPage
      title="Suppliers"
      subtitle="Manage vendor and supplier relationships"
      entityName="supplier"
      api={{ list: getSuppliers, create: createSupplier, update: updateSupplier, remove: deleteSupplier }}
    />
  );
}
