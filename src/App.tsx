/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { 
  Plus, 
  Trash2, 
  BarChart3, 
  Settings2, 
  Calculator, 
  Info,
  ChevronRight,
  Trophy,
  AlertCircle,
  RotateCcw
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer,
  Cell,
  ScatterChart,
  Scatter,
  ZAxis,
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis
} from 'recharts';
import { motion, AnimatePresence } from 'motion/react';
import { NonCostCriteria, OptionData, AssessmentResult } from './types';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const INITIAL_CRITERIA: NonCostCriteria[] = [
  { 
    id: 'prog', 
    name: 'Project Program', 
    description: 'Evaluates the project timeline, including schedule certainty, speed of delivery, and potential impacts on the critical path or key milestones.',
    weight: 15, 
    subCriteria: [
      { id: 'prog-1', name: 'Schedule Reliability', weight: 50 },
      { id: 'prog-2', name: 'Delivery Speed', weight: 50 }
    ] 
  },
  { 
    id: 'const', 
    name: 'Constructability', 
    description: 'Assesses the ease and safety of construction, considering site constraints, logistical challenges, and the complexity of the physical build.',
    weight: 15, 
    subCriteria: [
      { id: 'const-1', name: 'Site Access & Logistics', weight: 40 },
      { id: 'const-2', name: 'Safety Risks', weight: 60 }
    ] 
  },
  { 
    id: 'oper', 
    name: 'Operability', 
    description: 'Focuses on the long-term functionality of the asset, including maintenance requirements, system reliability, and operational efficiency.',
    weight: 20, 
    subCriteria: [
      { id: 'oper-1', name: 'Maintenance Ease', weight: 50 },
      { id: 'oper-2', name: 'System Reliability', weight: 50 }
    ] 
  },
  { 
    id: 'env', 
    name: 'Environmental Impact', 
    description: 'Measures the ecological footprint, covering carbon emissions, biodiversity impact, waste generation, and resource sustainability.',
    weight: 20, 
    subCriteria: [
      { id: 'env-1', name: 'Carbon Footprint', weight: 70 },
      { id: 'env-2', name: 'Waste Management', weight: 30 }
    ] 
  },
  { 
    id: 'socio', 
    name: 'Socio-Economic Impact', 
    description: 'Evaluates the project’s effect on the local community and economy, including job creation, social disruption, and visual amenity.',
    weight: 15, 
    subCriteria: [
      { id: 'socio-1', name: 'Local Employment', weight: 40 },
      { id: 'socio-2', name: 'Community Disruption', weight: 60 }
    ] 
  },
  { 
    id: 'reg', 
    name: 'Regulatory Compliance', 
    description: 'Assesses alignment with legal frameworks, planning requirements, health and safety legislation, and technical industry standards.',
    weight: 15, 
    subCriteria: [
      { id: 'reg-1', name: 'Planning Risk', weight: 60 },
      { id: 'reg-2', name: 'Technical Standards', weight: 40 }
    ] 
  },
];

const INITIAL_OPTIONS: OptionData[] = [
  {
    id: 'base',
    name: 'Base Case',
    description: 'The existing scenario or standard solution used as a benchmark for comparison.',
    isBaseCase: true,
    nonCostScores: {
      'prog-1': 50, 'prog-2': 50,
      'const-1': 50, 'const-2': 50,
      'oper-1': 50, 'oper-2': 50,
      'env-1': 50, 'env-2': 50,
      'socio-1': 50, 'socio-2': 50,
      'reg-1': 50, 'reg-2': 50,
    },
    costs: { capex: 1000, opex: 200, totex: 1200 },
  },
];

export default function App() {
  const [criteria, setCriteria] = useState<NonCostCriteria[]>(INITIAL_CRITERIA);
  const [options, setOptions] = useState<OptionData[]>(INITIAL_OPTIONS);
  const [opexFactor, setOpexFactor] = useState<number>(15);
  const [activeTab, setActiveTab] = useState<'criteria' | 'options' | 'results'>('criteria');

  const totalWeight = useMemo(() => criteria.reduce((sum, c) => sum + c.weight, 0), [criteria]);

  const addOption = () => {
    if (options.length >= 10) return;
    const newId = `opt-${Date.now()}`;
    const initialScores: Record<string, number> = {};
    criteria.forEach(c => {
      c.subCriteria.forEach(sc => {
        initialScores[sc.id] = 50;
      });
    });
    setOptions([...options, {
      id: newId,
      name: `Option ${options.length + 1}`,
      description: '',
      isBaseCase: false,
      nonCostScores: initialScores,
      costs: { capex: 1000, opex: 200, totex: 1200 },
    }]);
  };

  const removeOption = (id: string) => {
    if (options.find(o => o.id === id)?.isBaseCase) return;
    setOptions(options.filter(o => o.id !== id));
  };

  const updateWeight = (id: string, weight: number) => {
    setCriteria(criteria.map(c => c.id === id ? { ...c, weight: Math.max(0, weight) } : c));
  };

  const addCriteria = () => {
    const newId = `crit-${Date.now()}`;
    const newCriteria: NonCostCriteria = {
      id: newId,
      name: 'New Assessment Parameter',
      weight: 0,
      subCriteria: [{ id: `sub-${Date.now()}`, name: 'Default Sub-Criteria', weight: 100 }]
    };
    setCriteria([...criteria, newCriteria]);
    
    // Update existing options to have scores for the new sub-criteria
    setOptions(options.map(o => ({
      ...o,
      nonCostScores: { ...o.nonCostScores, [newCriteria.subCriteria[0].id]: 50 }
    })));
  };

  const removeCriteria = (id: string) => {
    setCriteria(criteria.filter(c => c.id !== id));
  };

  const updateCriteriaName = (id: string, name: string) => {
    setCriteria(criteria.map(c => c.id === id ? { ...c, name } : c));
  };

  const updateCriteriaDescription = (id: string, description: string) => {
    setCriteria(criteria.map(c => c.id === id ? { ...c, description } : c));
  };

  const resetCriteria = () => {
    if (window.confirm('Are you sure you want to reset all criteria and parameters to defaults? This will also reset your options to ensure compatibility.')) {
      setCriteria(INITIAL_CRITERIA);
      setOpexFactor(15);
      setOptions(INITIAL_OPTIONS);
    }
  };

  const resetOptions = () => {
    if (window.confirm('Are you sure you want to reset all options and scores?')) {
      setOptions(INITIAL_OPTIONS);
    }
  };

  const resetAll = () => {
    if (window.confirm('Are you sure you want to reset the entire assessment? All data will be lost.')) {
      setCriteria(INITIAL_CRITERIA);
      setOptions(INITIAL_OPTIONS);
      setOpexFactor(15);
      setActiveTab('criteria');
    }
  };

  const addSubCriteria = (criteriaId: string) => {
    setCriteria(criteria.map(c => {
      if (c.id === criteriaId) {
        const newSubId = `sub-${Date.now()}`;
        return {
          ...c,
          subCriteria: [...c.subCriteria, { id: newSubId, name: 'New Sub-Criteria', weight: 0 }]
        };
      }
      return c;
    }));
  };

  const removeSubCriteria = (criteriaId: string, subId: string) => {
    setCriteria(criteria.map(c => {
      if (c.id === criteriaId) {
        return {
          ...c,
          subCriteria: c.subCriteria.filter(sc => sc.id !== subId)
        };
      }
      return c;
    }));
  };

  const updateSubCriteria = (criteriaId: string, subId: string, updates: Partial<{ name: string, weight: number }>) => {
    setCriteria(criteria.map(c => {
      if (c.id === criteriaId) {
        return {
          ...c,
          subCriteria: c.subCriteria.map(sc => sc.id === subId ? { ...sc, ...updates } : sc)
        };
      }
      return c;
    }));
  };

  const updateOptionScore = (optionId: string, subCriteriaId: string, score: number) => {
    setOptions(options.map(o => o.id === optionId ? {
      ...o,
      nonCostScores: { ...o.nonCostScores, [subCriteriaId]: Math.min(100, Math.max(0, score)) }
    } : o));
  };

  const updateOptionCost = (optionId: string, field: keyof OptionData['costs'], value: number) => {
    setOptions(options.map(o => {
      if (o.id === optionId) {
        const newCosts = { ...o.costs, [field]: Math.max(0, value) };
        // Recalculate TOTEX based on formula: CAPEX + (opexFactor * OPEX)
        // If the user manually edits TOTEX, we respect that, but usually it's derived.
        // For this requirement, we'll make TOTEX read-only or auto-calculated.
        newCosts.totex = newCosts.capex + (opexFactor * newCosts.opex);
        return { ...o, costs: newCosts };
      }
      return o;
    }));
  };

  // Effect to update all TOTEX values when opexFactor changes
  React.useEffect(() => {
    setOptions(prev => prev.map(o => ({
      ...o,
      costs: {
        ...o.costs,
        totex: o.costs.capex + (opexFactor * o.costs.opex)
      }
    })));
  }, [opexFactor]);

  const results: AssessmentResult[] = useMemo(() => {
    return options.map(opt => {
      const categoryScores: Record<string, number> = {};
      
      const performance = criteria.reduce((sum, c) => {
        const criteriaPerformance = c.subCriteria.reduce((subSum, sc) => {
          const score = opt.nonCostScores[sc.id] || 0;
          return subSum + (score * (sc.weight / 100));
        }, 0);
        
        categoryScores[c.id] = criteriaPerformance;
        return sum + (criteriaPerformance * (c.weight / 100));
      }, 0);

      return {
        optionId: opt.id,
        optionName: opt.name,
        performance,
        categoryScores,
        valueCapex: opt.costs.capex > 0 ? performance / opt.costs.capex : 0,
        valueOpex: opt.costs.opex > 0 ? performance / opt.costs.opex : 0,
        valueTotex: opt.costs.totex > 0 ? performance / opt.costs.totex : 0,
        isBaseCase: opt.isBaseCase
      };
    });
  }, [options, criteria]);

  const bestOption = useMemo(() => {
    if (results.length === 0) return null;
    return [...results].sort((a, b) => b.valueTotex - a.valueTotex)[0];
  }, [results]);

  return (
    <div className="min-h-screen bg-[#F8F9FA] text-[#1A1A1A] font-sans selection:bg-emerald-100">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-emerald-600 rounded-lg flex items-center justify-center text-white shadow-lg shadow-emerald-200">
              <Calculator size={24} />
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight">ValueOptic</h1>
              <p className="text-xs text-gray-500 font-medium uppercase tracking-wider">Multi-Criteria Assessment</p>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <nav className="flex gap-1 bg-gray-100 p-1 rounded-xl">
              {[
                { id: 'criteria', label: 'Criteria', icon: Settings2 },
                { id: 'options', label: 'Options', icon: Plus },
                { id: 'results', label: 'Results', icon: BarChart3 },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={cn(
                    "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200",
                    activeTab === tab.id 
                      ? "bg-white text-emerald-600 shadow-sm" 
                      : "text-gray-500 hover:text-gray-700 hover:bg-gray-200"
                  )}
                >
                  <tab.icon size={16} />
                  {tab.label}
                </button>
              ))}
            </nav>
            <button
              onClick={() => window.location.reload()}
              className="p-2 text-gray-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-xl transition-all"
              title="Reload Application"
            >
              <RotateCcw size={20} />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <AnimatePresence mode="wait">
          {activeTab === 'criteria' && (
            <motion.div
              key="criteria"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-6"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">Assessment Parameters</h2>
                  <p className="text-gray-500 mt-1">Define the relative importance of each qualitative factor and financial multipliers.</p>
                </div>
                <div className="flex gap-4">
                  <button
                    onClick={() => window.location.reload()}
                    className="p-2 text-gray-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-xl transition-all"
                    title="Refresh Page"
                  >
                    <RotateCcw size={18} />
                  </button>
                  <button
                    onClick={resetCriteria}
                    className="flex items-center gap-2 text-gray-400 hover:text-emerald-600 hover:bg-emerald-50 px-4 py-2 rounded-xl text-sm font-bold transition-all"
                  >
                    <RotateCcw size={16} />
                    Reset Criteria
                  </button>
                  <button
                    onClick={addCriteria}
                    className="flex items-center gap-2 bg-emerald-600 text-white px-4 py-2 rounded-xl font-bold shadow-sm hover:bg-emerald-700 transition-all"
                  >
                    <Plus size={18} />
                    Add Main Criteria
                  </button>
                  <div className="bg-white border border-gray-200 px-4 py-2 rounded-xl shadow-sm flex items-center gap-3">
                    <span className="text-xs font-black text-gray-400 uppercase tracking-widest">OPEX Factor</span>
                    <input 
                      type="number" 
                      value={opexFactor} 
                      onChange={(e) => setOpexFactor(Math.max(1, parseInt(e.target.value) || 0))}
                      className="w-12 text-center font-mono font-bold text-emerald-600 bg-emerald-50 rounded p-1 border-none focus:ring-0"
                    />
                  </div>
                  <div className={cn(
                    "px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2 border",
                    totalWeight > 100 ? "bg-red-50 text-red-700 border-red-100" : "bg-emerald-50 text-emerald-700 border-emerald-100"
                  )}>
                    {totalWeight > 100 && <AlertCircle size={16} />}
                    Total Weight: {totalWeight}/100
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-6">
                {criteria.map((c) => (
                  <div key={c.id} className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow">
                    <div className="flex items-center justify-between mb-6">
                      <div className="flex items-center gap-4 flex-1">
                        <div className="w-12 h-12 bg-emerald-50 rounded-xl flex items-center justify-center text-emerald-600 font-bold">
                          {c.weight}%
                        </div>
                        <div className="flex-1 max-w-md">
                          <input
                            type="text"
                            value={c.name}
                            onChange={(e) => updateCriteriaName(c.id, e.target.value)}
                            className="w-full bg-transparent border-b border-transparent hover:border-gray-200 focus:border-emerald-500 font-bold text-lg focus:ring-0 p-0 transition-all"
                          />
                          <textarea
                            value={c.description || ''}
                            onChange={(e) => updateCriteriaDescription(c.id, e.target.value)}
                            placeholder="Add criteria description..."
                            className="w-full bg-transparent border-none text-sm text-gray-500 focus:ring-0 p-0 mt-2 resize-none min-h-[60px]"
                            rows={3}
                          />
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <input
                          type="range"
                          min="0"
                          max="100"
                          value={c.weight}
                          onChange={(e) => updateWeight(c.id, parseInt(e.target.value))}
                          className="w-32 accent-emerald-600"
                        />
                        <button
                          onClick={() => addSubCriteria(c.id)}
                          className="flex items-center gap-2 text-emerald-600 hover:bg-emerald-50 px-3 py-1.5 rounded-lg text-sm font-bold transition-colors"
                        >
                          <Plus size={16} /> Add Sub-Criteria
                        </button>
                        <button
                          onClick={() => removeCriteria(c.id)}
                          className="text-gray-400 hover:text-red-500 transition-colors ml-2"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </div>

                    <div className="space-y-3 pl-16">
                      {c.subCriteria.map((sc) => (
                        <div key={sc.id} className="flex items-center gap-4 bg-gray-50 p-3 rounded-xl border border-gray-100">
                          <input
                            type="text"
                            value={sc.name}
                            onChange={(e) => updateSubCriteria(c.id, sc.id, { name: e.target.value })}
                            className="flex-1 bg-transparent border-none font-medium text-sm focus:ring-0 p-0"
                          />
                          <div className="flex items-center gap-3">
                            <span className="text-[10px] font-black text-gray-400 uppercase">Weight %</span>
                            <input
                              type="number"
                              value={sc.weight}
                              onChange={(e) => updateSubCriteria(c.id, sc.id, { weight: parseInt(e.target.value) })}
                              className="w-16 text-right font-mono text-sm font-bold bg-white border border-gray-200 rounded p-1"
                            />
                            <button
                              onClick={() => removeSubCriteria(c.id, sc.id)}
                              className="text-gray-400 hover:text-red-500 transition-colors"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </div>
                      ))}
                      {c.subCriteria.length === 0 && (
                        <p className="text-sm text-gray-400 italic">No sub-criteria defined. Add one to enable scoring.</p>
                      )}
                      {c.subCriteria.reduce((sum, sc) => sum + sc.weight, 0) !== 100 && c.subCriteria.length > 0 && (
                        <p className="text-[10px] text-red-500 font-bold flex items-center gap-1">
                          <AlertCircle size={10} /> Sub-criteria weights must sum to 100% (Current: {c.subCriteria.reduce((sum, sc) => sum + sc.weight, 0)}%)
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
              
              {totalWeight > 100 && (
                <div className="bg-red-50 border border-red-200 p-4 rounded-xl flex items-start gap-3 text-red-800">
                  <AlertCircle className="mt-0.5 shrink-0" size={18} />
                  <div>
                    <p className="font-bold">Total weight exceeds 100%</p>
                    <p className="text-sm opacity-90">Please adjust the criteria weights so they sum to 100 or less for accurate assessment.</p>
                  </div>
                </div>
              )}
            </motion.div>
          )}

          {activeTab === 'options' && (
            <motion.div
              key="options"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-6"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">Options Assessment</h2>
                  <p className="text-gray-500 mt-1">Score each option (0-100) against the criteria and input costs.</p>
                </div>
                <div className="flex gap-4">
                  <button
                    onClick={() => window.location.reload()}
                    className="p-2 text-gray-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-xl transition-all"
                    title="Refresh Page"
                  >
                    <RotateCcw size={18} />
                  </button>
                  <button
                    onClick={resetOptions}
                    className="flex items-center gap-2 text-gray-400 hover:text-emerald-600 hover:bg-emerald-50 px-4 py-2 rounded-xl text-sm font-bold transition-all"
                  >
                    <RotateCcw size={16} />
                    Reset Options
                  </button>
                  <button
                    onClick={addOption}
                    disabled={options.length >= 10}
                    className="flex items-center gap-2 bg-emerald-600 text-white px-6 py-2.5 rounded-xl font-bold shadow-lg shadow-emerald-200 hover:bg-emerald-700 disabled:opacity-50 disabled:shadow-none transition-all"
                  >
                    <Plus size={20} />
                    Add Option ({options.length}/10)
                  </button>
                </div>
              </div>

              <div className="space-y-8">
                {options.map((opt, optIdx) => (
                  <div key={opt.id} className="bg-white rounded-3xl border border-gray-200 shadow-sm overflow-hidden">
                    <div className="bg-gray-50 px-6 py-4 border-b border-gray-200">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-4 flex-1">
                          <span className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center text-xs font-bold text-gray-600">
                            {optIdx + 1}
                          </span>
                          <div className="relative group flex-1 max-w-md">
                            <input
                              type="text"
                              value={opt.name}
                              readOnly={opt.isBaseCase}
                              onChange={(e) => setOptions(options.map(o => o.id === opt.id ? { ...o, name: e.target.value } : o))}
                              placeholder="Enter option name..."
                              className={cn(
                                "w-full bg-transparent border-b-2 border-transparent font-bold text-lg focus:ring-0 p-0 transition-all",
                                !opt.isBaseCase && "hover:border-gray-200 focus:border-emerald-500",
                                opt.isBaseCase ? "text-gray-900 cursor-default" : "text-emerald-700"
                              )}
                            />
                            {!opt.isBaseCase && (
                              <div className="absolute -right-6 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity">
                                <Settings2 size={12} className="text-gray-400" />
                              </div>
                            )}
                          </div>
                          {opt.isBaseCase && (
                            <span className="bg-blue-100 text-blue-700 text-[10px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full">
                              Base Case
                            </span>
                          )}
                        </div>
                        {!opt.isBaseCase && (
                          <button 
                            onClick={() => removeOption(opt.id)}
                            className="text-gray-400 hover:text-red-500 transition-colors"
                          >
                            <Trash2 size={18} />
                          </button>
                        )}
                      </div>
                      <div className="pl-12">
                        <textarea
                          placeholder="Add a detailed description for this option..."
                          value={opt.description || ''}
                          onChange={(e) => setOptions(options.map(o => o.id === opt.id ? { ...o, description: e.target.value } : o))}
                          className="w-full bg-transparent border-none text-sm text-gray-500 focus:ring-0 p-0 resize-none min-h-[40px]"
                          rows={2}
                        />
                      </div>
                    </div>

                    <div className="p-6 grid grid-cols-1 lg:grid-cols-2 gap-8">
                      {/* Non-Cost Scores */}
                      <div>
                        <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                          <Settings2 size={14} /> Non-Cost Performance
                        </h3>
                        <div className="space-y-6">
                          {criteria.map((c) => (
                            <div key={c.id} className="space-y-3">
                              <div className="flex flex-col">
                                <div className="flex items-center justify-between">
                                  <h4 className="text-sm font-bold text-gray-900">{c.name}</h4>
                                  <span className="text-[10px] font-black text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded uppercase">
                                    Weight: {c.weight}%
                                  </span>
                                </div>
                                {c.description && (
                                  <p className="text-xs text-gray-500 italic mt-2 leading-relaxed bg-gray-50 p-2 rounded-lg border border-gray-100">
                                    {c.description}
                                  </p>
                                )}
                              </div>
                              <div className="space-y-3 pl-4 border-l-2 border-gray-100">
                                {c.subCriteria.map((sc) => (
                                  <div key={sc.id} className="flex items-center gap-4">
                                    <div className="flex-1">
                                      <div className="flex justify-between mb-1">
                                        <p className="text-xs font-medium text-gray-600">{sc.name}</p>
                                        <p className="text-[10px] text-gray-400">{sc.weight}% of {c.name}</p>
                                      </div>
                                      <input
                                        type="range"
                                        min="0"
                                        max="100"
                                        value={opt.nonCostScores[sc.id] || 0}
                                        onChange={(e) => updateOptionScore(opt.id, sc.id, parseInt(e.target.value))}
                                        className="w-full accent-emerald-600"
                                      />
                                    </div>
                                    <div className="w-12">
                                      <input
                                        type="number"
                                        value={opt.nonCostScores[sc.id] || 0}
                                        onChange={(e) => updateOptionScore(opt.id, sc.id, parseInt(e.target.value))}
                                        className="w-full text-center font-mono text-sm font-bold bg-gray-50 border-none rounded p-1"
                                      />
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Cost Inputs */}
                      <div className="bg-gray-50/50 p-6 rounded-2xl border border-gray-100">
                        <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                          <Calculator size={14} /> Cost Assessment
                        </h3>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                          {(['capex', 'opex'] as const).map((field) => (
                            <div key={field} className="space-y-2">
                              <label className="text-xs font-bold text-gray-500 uppercase">{field}</label>
                              <div className="relative">
                                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 font-mono text-sm">$</span>
                                <input
                                  type="number"
                                  value={opt.costs[field]}
                                  onChange={(e) => updateOptionCost(opt.id, field, parseFloat(e.target.value))}
                                  className="w-full pl-7 pr-3 py-2 bg-white border border-gray-200 rounded-xl font-mono text-sm focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                                />
                              </div>
                            </div>
                          ))}
                          <div className="space-y-2">
                            <label className="text-xs font-bold text-gray-500 uppercase">totex (Calculated)</label>
                            <div className="relative">
                              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 font-mono text-sm">$</span>
                              <input
                                type="number"
                                value={opt.costs.totex}
                                readOnly
                                className="w-full pl-7 pr-3 py-2 bg-gray-100 border border-gray-200 rounded-xl font-mono text-sm text-gray-500 cursor-not-allowed"
                              />
                            </div>
                          </div>
                        </div>
                        <div className="mt-4 text-[10px] text-gray-400 italic">
                          Formula: TOTEX = CAPEX + ({opexFactor} × OPEX)
                        </div>
                        <div className="mt-6 pt-6 border-t border-gray-200 flex items-center justify-between">
                          <div className="text-sm text-gray-500">Calculated Performance</div>
                          <div className="text-2xl font-black text-emerald-600">
                            {results.find(r => r.optionId === opt.id)?.performance.toFixed(1)}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {activeTab === 'results' && (
            <motion.div
              key="results"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-8"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">Assessment Results</h2>
                  <p className="text-gray-500 mt-1">Comprehensive analysis of performance, cost, and value for all project options.</p>
                </div>
                <div className="flex items-center gap-4">
                  <button
                    onClick={() => window.location.reload()}
                    className="p-2 text-gray-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-xl transition-all"
                    title="Refresh Page"
                  >
                    <RotateCcw size={18} />
                  </button>
                  <button
                    onClick={resetAll}
                    className="flex items-center gap-2 text-gray-400 hover:text-red-600 hover:bg-red-50 px-4 py-2 rounded-xl text-sm font-bold transition-all"
                  >
                    <RotateCcw size={16} />
                    Reset All Data
                  </button>
                </div>
              </div>

              {/* Summary Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white p-6 rounded-3xl border border-gray-200 shadow-sm">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 bg-emerald-100 text-emerald-600 rounded-xl flex items-center justify-center">
                      <Trophy size={20} />
                    </div>
                    <h3 className="font-bold text-gray-900">Best Value (TOTEX)</h3>
                  </div>
                  <div className="text-3xl font-black text-emerald-600 mb-1">
                    {bestOption?.optionName}
                  </div>
                  <p className="text-sm text-gray-500">
                    Value Score: {bestOption?.valueTotex.toFixed(4)}
                  </p>
                </div>

                <div className="bg-white p-6 rounded-3xl border border-gray-200 shadow-sm">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 bg-blue-100 text-blue-600 rounded-xl flex items-center justify-center">
                      <BarChart3 size={20} />
                    </div>
                    <h3 className="font-bold text-gray-900">Highest Performance</h3>
                  </div>
                  <div className="text-3xl font-black text-blue-600 mb-1">
                    {[...results].sort((a, b) => b.performance - a.performance)[0]?.optionName}
                  </div>
                  <p className="text-sm text-gray-500">
                    Score: {[...results].sort((a, b) => b.performance - a.performance)[0]?.performance.toFixed(1)}
                  </p>
                </div>

                <div className="bg-white p-6 rounded-3xl border border-gray-200 shadow-sm">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 bg-purple-100 text-purple-600 rounded-xl flex items-center justify-center">
                      <Calculator size={20} />
                    </div>
                    <h3 className="font-bold text-gray-900">Lowest TOTEX</h3>
                  </div>
                  <div className="text-3xl font-black text-purple-600 mb-1">
                    {options.sort((a, b) => a.costs.totex - b.costs.totex)[0]?.name}
                  </div>
                  <p className="text-sm text-gray-500">
                    Cost: ${options.sort((a, b) => a.costs.totex - b.costs.totex)[0]?.costs.totex.toLocaleString()}
                  </p>
                </div>
              </div>

              {/* Summary Report Section */}
              <div className="bg-white p-8 rounded-3xl border border-gray-200 shadow-sm">
                <div className="flex items-center justify-between mb-8">
                  <h3 className="text-2xl font-bold flex items-center gap-3">
                    <Info size={24} className="text-emerald-600" />
                    Executive Summary Report
                  </h3>
                  <button 
                    onClick={() => window.print()}
                    className="flex items-center gap-2 text-sm font-bold text-gray-500 hover:text-emerald-600 transition-colors"
                  >
                    <ChevronRight size={16} className="rotate-90" />
                    Export PDF / Print
                  </button>
                </div>

                <div className="space-y-8">
                  <div className="prose prose-emerald max-w-none">
                    <p className="text-gray-600 leading-relaxed">
                      This assessment evaluates <strong>{options.length}</strong> project options based on a weighted multi-criteria framework. 
                      The analysis considers both qualitative performance (non-cost) and financial investment (CAPEX, OPEX, and TOTEX).
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="bg-emerald-50/50 p-6 rounded-2xl border border-emerald-100">
                      <h4 className="text-emerald-900 font-bold mb-3 flex items-center gap-2">
                        <Trophy size={18} /> Value Leadership
                      </h4>
                      <p className="text-sm text-emerald-800 leading-relaxed">
                        <strong>{bestOption?.optionName}</strong> has been identified as the optimal solution, 
                        offering the highest value ratio of <strong>{bestOption?.valueTotex.toFixed(4)}</strong>. 
                        This indicates it provides the most significant performance benefit relative to its total lifecycle cost.
                      </p>
                    </div>

                    <div className="bg-blue-50/50 p-6 rounded-2xl border border-blue-100">
                      <h4 className="text-blue-900 font-bold mb-3 flex items-center gap-2">
                        <BarChart3 size={18} /> Performance Leader
                      </h4>
                      <p className="text-sm text-blue-800 leading-relaxed">
                        In terms of pure qualitative benefit, <strong>{[...results].sort((a, b) => b.performance - a.performance)[0]?.optionName}</strong> leads with a score of 
                        <strong>{[...results].sort((a, b) => b.performance - a.performance)[0]?.performance.toFixed(1)}</strong>.
                      </p>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <h4 className="text-sm font-black text-gray-400 uppercase tracking-widest">Assessment Framework</h4>
                    <div className="grid grid-cols-1 gap-4">
                      {criteria.map((c) => (
                        <div key={c.id} className="bg-gray-50 p-4 rounded-2xl border border-gray-100">
                          <div className="flex items-center justify-between mb-2">
                            <span className="font-bold text-gray-900">{c.name}</span>
                            <span className="text-[10px] font-black text-emerald-600 bg-emerald-100 px-2 py-0.5 rounded uppercase">Weight: {c.weight}%</span>
                          </div>
                          <p className="text-sm text-gray-600 leading-relaxed">
                            {c.description || 'No description provided for this criteria.'}
                          </p>
                          <div className="mt-3 flex flex-wrap gap-2">
                            {c.subCriteria.map(sc => (
                              <span key={sc.id} className="text-[10px] bg-white border border-gray-200 px-2 py-1 rounded-lg text-gray-500">
                                {sc.name} ({sc.weight}%)
                              </span>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-4">
                    <h4 className="text-sm font-black text-gray-400 uppercase tracking-widest">Option Summaries</h4>
                    <div className="space-y-4">
                      {options.map((opt) => (
                        <div key={opt.id} className="border-l-4 border-gray-200 pl-4 py-1">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-bold text-gray-900">{opt.name}</span>
                            {opt.isBaseCase && <span className="text-[10px] bg-blue-100 text-blue-700 px-1.5 py-0.5 rounded font-bold uppercase">Base</span>}
                          </div>
                          <p className="text-sm text-gray-500 italic">
                            {opt.description || 'No detailed description provided.'}
                          </p>
                          <div className="mt-2 flex gap-4 text-[10px] font-mono font-bold text-gray-400 uppercase">
                            <span>Perf: {results.find(r => r.optionId === opt.id)?.performance.toFixed(1)}</span>
                            <span>Totex: ${opt.costs.totex.toLocaleString()}</span>
                            <span className="text-emerald-600">Value: {results.find(r => r.optionId === opt.id)?.valueTotex.toFixed(4)}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Criteria Mapping Radar Chart */}
              <div className="bg-white p-8 rounded-3xl border border-gray-200 shadow-sm">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-xl font-bold flex items-center gap-2">
                    <BarChart3 size={20} className="text-emerald-600" />
                    Criteria Performance Mapping
                  </h3>
                  <div className="text-xs text-gray-400 font-medium">
                    Mapping performance across main criteria categories
                  </div>
                </div>
                <div className="h-[500px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <RadarChart cx="50%" cy="50%" outerRadius="80%" data={
                      criteria.map(c => {
                        const dataPoint: any = { subject: c.name, fullMark: 100 };
                        results.forEach(res => {
                          dataPoint[res.optionName] = res.categoryScores[c.id] || 0;
                        });
                        return dataPoint;
                      })
                    }>
                      <PolarGrid stroke="#E2E8F0" />
                      <PolarAngleAxis 
                        dataKey="subject" 
                        tick={{ fill: '#64748B', fontSize: 12, fontWeight: 600 }}
                      />
                      <PolarRadiusAxis angle={30} domain={[0, 100]} axisLine={false} tick={false} />
                      {results.map((res, idx) => (
                        <Radar
                          key={res.optionId}
                          name={res.optionName}
                          dataKey={res.optionName}
                          stroke={res.isBaseCase ? '#3B82F6' : [
                            '#10B981', '#F59E0B', '#8B5CF6', '#EC4899', '#06B6D4', '#F43F5E', '#14B8A6', '#F97316', '#6366F1'
                          ][idx % 9]}
                          fill={res.isBaseCase ? '#3B82F6' : [
                            '#10B981', '#F59E0B', '#8B5CF6', '#EC4899', '#06B6D4', '#F43F5E', '#14B8A6', '#F97316', '#6366F1'
                          ][idx % 9]}
                          fillOpacity={0.3}
                        />
                      ))}
                      <Legend />
                      <Tooltip 
                        contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                      />
                    </RadarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Performance Chart */}
              <div className="bg-white p-8 rounded-3xl border border-gray-200 shadow-sm">
                <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
                  <BarChart3 size={20} className="text-emerald-600" />
                  Performance vs. Cost Comparison
                </h3>
                <div className="h-[400px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={results} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                      <XAxis 
                        dataKey="optionName" 
                        axisLine={false} 
                        tickLine={false} 
                        tick={{ fontSize: 12, fontWeight: 600, fill: '#64748B' }}
                      />
                      <YAxis 
                        axisLine={false} 
                        tickLine={false} 
                        tick={{ fontSize: 12, fontWeight: 600, fill: '#64748B' }}
                      />
                      <Tooltip 
                        contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                        cursor={{ fill: '#F8F9FA' }}
                      />
                      <Legend verticalAlign="top" align="right" iconType="circle" wrapperStyle={{ paddingBottom: '20px' }} />
                      <Bar dataKey="performance" name="Non-Cost Performance" fill="#10B981" radius={[6, 6, 0, 0]} barSize={40} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Value Analysis Table */}
              <div className="bg-white rounded-3xl border border-gray-200 shadow-sm overflow-hidden">
                <div className="px-8 py-6 border-b border-gray-200 flex items-center justify-between">
                  <h3 className="text-xl font-bold">Value Analysis Table</h3>
                  <div className="text-xs font-medium text-gray-400 uppercase tracking-widest">
                    Value = Performance / Cost
                  </div>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-gray-50">
                        <th className="px-8 py-4 text-xs font-black text-gray-400 uppercase tracking-widest">Option</th>
                        <th className="px-8 py-4 text-xs font-black text-gray-400 uppercase tracking-widest">Performance</th>
                        <th className="px-8 py-4 text-xs font-black text-gray-400 uppercase tracking-widest">Value (CAPEX)</th>
                        <th className="px-8 py-4 text-xs font-black text-gray-400 uppercase tracking-widest">Value (OPEX)</th>
                        <th className="px-8 py-4 text-xs font-black text-gray-400 uppercase tracking-widest">Value (TOTEX)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {results.map((res) => (
                        <tr key={res.optionId} className={cn(
                          "hover:bg-gray-50/50 transition-colors",
                          res.optionId === bestOption?.optionId && "bg-emerald-50/30"
                        )}>
                          <td className="px-8 py-5">
                            <div className="flex items-center gap-3">
                              <span className="font-bold text-gray-900">{res.optionName}</span>
                              {res.isBaseCase && (
                                <span className="text-[9px] font-black text-blue-500 border border-blue-200 px-1.5 py-0.5 rounded uppercase">Base</span>
                              )}
                              {res.optionId === bestOption?.optionId && (
                                <span className="text-[9px] font-black text-emerald-600 bg-emerald-100 px-1.5 py-0.5 rounded uppercase">Best Value</span>
                              )}
                            </div>
                          </td>
                          <td className="px-8 py-5 font-mono font-bold text-gray-600">{res.performance.toFixed(2)}</td>
                          <td className="px-8 py-5 font-mono text-sm text-gray-500">{res.valueCapex.toFixed(5)}</td>
                          <td className="px-8 py-5 font-mono text-sm text-gray-500">{res.valueOpex.toFixed(5)}</td>
                          <td className="px-8 py-5 font-mono font-black text-emerald-600">{res.valueTotex.toFixed(5)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Value Matrix Scatter Plot */}
              <div className="bg-white p-8 rounded-3xl border border-gray-200 shadow-sm">
                <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
                  <BarChart3 size={20} className="text-emerald-600" />
                  Value Matrix (Performance vs. TOTEX)
                </h3>
                <div className="h-[400px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <ScatterChart margin={{ top: 20, right: 30, bottom: 20, left: 20 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
                      <XAxis 
                        type="number" 
                        dataKey="totex" 
                        name="TOTEX" 
                        unit="$" 
                        label={{ value: 'Total Cost (TOTEX)', position: 'bottom', offset: 0, fontSize: 12, fontWeight: 600 }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <YAxis 
                        type="number" 
                        dataKey="performance" 
                        name="Performance" 
                        label={{ value: 'Performance Score', angle: -90, position: 'left', fontSize: 12, fontWeight: 600 }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <ZAxis type="number" range={[100, 1000]} />
                      <Tooltip cursor={{ strokeDasharray: '3 3' }} />
                      <Scatter name="Options" data={options.map(o => ({
                        name: o.name,
                        performance: results.find(r => r.optionId === o.id)?.performance || 0,
                        totex: o.costs.totex
                      }))} fill="#10B981">
                        {options.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.isBaseCase ? '#3B82F6' : '#10B981'} />
                        ))}
                      </Scatter>
                    </ScatterChart>
                  </ResponsiveContainer>
                </div>
                <div className="mt-4 flex items-center justify-center gap-6 text-xs font-bold uppercase tracking-widest">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                    <span>Base Case</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-emerald-500 rounded-full"></div>
                    <span>Proposed Options</span>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Footer Info */}
      <footer className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 border-t border-gray-200 mt-12">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="space-y-4">
            <h4 className="text-sm font-black text-gray-400 uppercase tracking-widest">Methodology</h4>
            <div className="bg-white p-6 rounded-2xl border border-gray-100 text-sm text-gray-600 leading-relaxed">
              <p className="mb-3">
                <strong>Performance:</strong> Calculated as the weighted sum of non-cost criteria scores. 
                Each criterion score (0-100) is multiplied by its relative weight (%).
              </p>
              <p>
                <strong>Value:</strong> Defined as Performance divided by Cost. This ratio identifies which option 
                provides the most qualitative benefit per unit of financial investment.
              </p>
            </div>
          </div>
          <div className="space-y-4">
            <h4 className="text-sm font-black text-gray-400 uppercase tracking-widest">Criteria Definitions</h4>
            <div className="grid grid-cols-2 gap-2">
              {INITIAL_CRITERIA.map(c => (
                <div key={c.id} className="bg-gray-50 px-3 py-2 rounded-lg text-xs font-medium text-gray-500 border border-gray-100">
                  {c.name}
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="mt-12 pt-8 border-t border-gray-100 text-center text-xs text-gray-400 font-medium">
          &copy; {new Date().getFullYear()} ValueOptic Assessment Framework. All rights reserved.
        </div>
      </footer>
    </div>
  );
}
