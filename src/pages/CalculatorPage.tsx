import React, { useState } from 'react';
import { NeigongSetBuilder } from '../components/NeigongSetBuilder';
import { SimpleTotalCalculator } from '../components/SimpleTotalCalculator';
import { NeigongSet } from '../types/neigong';

export const CalculatorPage: React.FC = () => {
  const [sets, setSets] = useState<NeigongSet[]>([]);
  const [activeSetId, setActiveSetId] = useState<string | null>(null);
  const [mode, setMode] = useState<'sets' | 'simple'>('sets'); // New mode state

  const handleSaveSet = (newSet: NeigongSet) => {
    setSets(prev => {
      const index = prev.findIndex(s => s.id === newSet.id);
      if (index >= 0) {
        const updated = [...prev];
        updated[index] = newSet;
        return updated;
      }
      return [...prev, newSet];
    });
    setActiveSetId(null); // Go back to list
  };

  const createNewSet = () => {
    const newId = Date.now().toString();
    const newSet: NeigongSet = {
      id: newId,
      name: `Set ${sets.length + 1}`,
      neigongs: Array(6).fill(null)
    };
    setSets([...sets, newSet]);
    setActiveSetId(newId);
  };

  const activeSet = sets.find(s => s.id === activeSetId);

  // Comparison View
  if (!activeSetId) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Mode Toggle */}
        <div className="flex justify-center mb-8">
            <div className="bg-gray-200 p-1 rounded-lg inline-flex">
                <button 
                    onClick={() => setMode('sets')}
                    className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${mode === 'sets' ? 'bg-white shadow text-blue-600' : 'text-gray-600 hover:text-gray-800'}`}
                >
                    Set Builder
                </button>
                <button 
                    onClick={() => setMode('simple')}
                    className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${mode === 'simple' ? 'bg-white shadow text-blue-600' : 'text-gray-600 hover:text-gray-800'}`}
                >
                    Simple Calculator
                </button>
            </div>
        </div>

        {mode === 'simple' ? (
            <SimpleTotalCalculator />
        ) : (
            <>
            <div className="flex justify-between items-center mb-8">
            <h2 className="text-2xl font-bold text-gray-900">My Neigong Sets</h2>
            <button
                onClick={createNewSet}
                className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors"
            >
                + Create New Set
            </button>
            </div>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {sets.map(set => {
                // Calculate simple score for display
                const score = set.neigongs.reduce((acc, slot) => {
                if (!slot) return acc;
                return acc + Object.values(slot.stats).reduce((a, b) => a + (b || 0), 0);
                }, 0);

                return (
                <div key={set.id} className="bg-white rounded-lg shadow-md p-6 border border-gray-200 hover:shadow-lg transition-shadow">
                    <div className="flex justify-between items-start mb-4">
                    <h3 className="text-xl font-semibold text-gray-800">{set.name}</h3>
                    <span className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-full font-bold">
                        Score: {score}
                    </span>
                    </div>
                    <div className="text-sm text-gray-500 mb-4">
                    {set.neigongs.filter(n => n !== null).length} / 6 Neigongs equipped
                    </div>
                    <div className="flex gap-2">
                    <button
                        onClick={() => setActiveSetId(set.id)}
                        className="flex-1 bg-blue-50 text-blue-600 px-3 py-2 rounded hover:bg-blue-100 transition-colors"
                    >
                        Edit
                    </button>
                    <button
                        onClick={() => setSets(sets.filter(s => s.id !== set.id))}
                        className="px-3 py-2 text-red-500 hover:bg-red-50 rounded transition-colors"
                    >
                        Delete
                    </button>
                    </div>
                </div>
                );
            })}
            </div>

            {sets.length === 0 && (
            <div className="text-center py-12 bg-gray-50 rounded-lg border-2 border-dashed border-gray-200">
                <p className="text-gray-500 mb-4">No sets created yet.</p>
                <button
                onClick={createNewSet}
                className="text-blue-600 font-medium hover:underline"
                >
                Create your first Neigong Set
                </button>
            </div>
            )}
            </>
        )}
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <button
        onClick={() => setActiveSetId(null)}
        className="mb-6 text-gray-500 hover:text-gray-900 flex items-center gap-2"
      >
        ← Back to Sets
      </button>
      <NeigongSetBuilder initialSet={activeSet} onSave={handleSaveSet} />
    </div>
  );
};
