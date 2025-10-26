import React from 'react';

interface Room {
  id: string;
  number: string;
  status: string;
}

interface AvailableRoomsModalProps {
  rooms: Room[];
  selectedRoomIds: string[];
  onSelect: (id: string) => void;
  onClose: () => void;
  onGenerateCode: () => void;
}

const AvailableRoomsModal: React.FC<AvailableRoomsModalProps> = ({ rooms, selectedRoomIds, onSelect, onClose, onGenerateCode }) => {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl p-6 max-w-lg w-full">
        <h2 className="text-xl font-bold mb-4">Select Available Rooms</h2>
        <div className="grid grid-cols-2 gap-4 mb-6">
          {rooms.map(room => (
            <button
              key={room.id}
              className={`p-4 rounded-lg border-2 font-semibold transition-colors ${selectedRoomIds.includes(room.id) ? 'border-emerald-600 bg-emerald-50' : 'border-gray-300 bg-gray-50'} ${room.status === 'available' ? '' : 'opacity-50 cursor-not-allowed'}`}
              disabled={room.status !== 'available'}
              onClick={() => onSelect(room.id)}
              aria-label={`Select Room ${room.number}`}
              title={`Select Room ${room.number}`}
            >
              Room {room.number}
            </button>
          ))}
        </div>
        <div className="flex justify-end gap-3">
          <button className="px-4 py-2 bg-gray-200 rounded-lg" onClick={onClose} aria-label="Cancel" title="Cancel">Cancel</button>
          <button className="px-4 py-2 bg-emerald-600 text-white rounded-lg" onClick={onGenerateCode} disabled={selectedRoomIds.length === 0} aria-label="Generate Room Customer Code" title="Generate Room Customer Code">Generate Room Customer Code</button>
        </div>
      </div>
    </div>
  );
};

export default AvailableRoomsModal;
