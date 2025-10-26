import React from 'react';

interface Table {
  id: string;
  tableNumber: string;
  status: string;
}

interface AvailableTablesModalProps {
  tables: Table[];
  selectedTableIds: string[];
  onSelect: (id: string) => void;
  onClose: () => void;
  onGenerateCode: () => void;
}

const AvailableTablesModal: React.FC<AvailableTablesModalProps> = ({ tables, selectedTableIds, onSelect, onClose, onGenerateCode }) => {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl p-6 max-w-lg w-full">
        <h2 className="text-xl font-bold mb-4">Select Available Tables</h2>
        <div className="grid grid-cols-2 gap-4 mb-6">
          {tables.map(table => (
            <button
              key={table.tableNumber}
              className={`p-4 rounded-lg border-2 font-semibold transition-colors ${selectedTableIds.includes(table.tableNumber) ? 'border-blue-600 bg-blue-50' : 'border-gray-300 bg-gray-50'} ${table.status === 'available' ? '' : 'opacity-50 cursor-not-allowed'}`}
              disabled={table.status !== 'available'}
              onClick={() => onSelect(table.tableNumber)}
              aria-label={`Select Table ${table.tableNumber}`}
              title={`Select Table ${table.tableNumber}`}
            >
              Table {table.tableNumber}
            </button>
          ))}
        </div>
        <div className="flex justify-end gap-3">
          <button className="px-4 py-2 bg-gray-200 rounded-lg" onClick={onClose} aria-label="Cancel" title="Cancel">Cancel</button>
          <button className="px-4 py-2 bg-blue-600 text-white rounded-lg" onClick={onGenerateCode} disabled={selectedTableIds.length === 0} aria-label="Generate Customer Code" title="Generate Customer Code">Generate Customer Code</button>
        </div>
      </div>
    </div>
  );
};

export default AvailableTablesModal;
