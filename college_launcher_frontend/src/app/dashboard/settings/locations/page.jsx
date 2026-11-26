"use client";
import React, { useState, useEffect } from "react";
import { Globe, MapPin, Plus, Edit2, Trash2, CheckCircle, Save, X } from "lucide-react";

export default function LocationManagementPage() {
  const [countries, setCountries] = useState(["India", "USA", "UK"]);
  const [states, setStates] = useState([
    "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh", "Goa",
    "Gujarat", "Haryana", "Himachal Pradesh", "Jharkhand", "Karnataka", "Kerala",
    "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya", "Mizoram", "Nagaland",
    "Odisha", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana", "Tripura",
    "Uttar Pradesh", "Uttarakhand", "West Bengal", "Chandigarh", "Delhi",
    "Jammu & Kashmir", "Ladakh", "Puducherry"
  ]);

  const [newCountry, setNewCountry] = useState("");
  const [newState, setNewState] = useState("");
  const [editingCountry, setEditingCountry] = useState(null);
  const [editCountryVal, setEditCountryVal] = useState("");
  const [editingState, setEditingState] = useState(null);
  const [editStateVal, setEditStateVal] = useState("");
  const [message, setMessage] = useState("");

  const showMsg = (txt) => {
    setMessage(txt);
    setTimeout(() => setMessage(""), 3500);
  };

  // ADD COUNTRY
  const handleAddCountry = (e) => {
    e.preventDefault();
    if (!newCountry.trim()) return;
    const name = newCountry.trim();
    if (countries.includes(name)) {
      showMsg("Country already exists!");
      return;
    }
    setCountries([...countries, name]);
    setNewCountry("");
    showMsg(`Country '${name}' added successfully!`);
  };

  // EDIT COUNTRY
  const handleSaveEditCountry = (oldVal) => {
    if (!editCountryVal.trim()) return;
    const val = editCountryVal.trim();
    setCountries(countries.map(c => c === oldVal ? val : c));
    setEditingCountry(null);
    showMsg(`Country updated to '${val}'!`);
  };

  // DELETE COUNTRY
  const handleDeleteCountry = (c) => {
    if (confirm(`Are you sure you want to delete country '${c}'?`)) {
      setCountries(countries.filter(item => item !== c));
      showMsg(`Country '${c}' deleted!`);
    }
  };

  // ADD STATE
  const handleAddState = (e) => {
    e.preventDefault();
    if (!newState.trim()) return;
    const name = newState.trim();
    if (states.includes(name)) {
      showMsg("State already exists!");
      return;
    }
    setStates([...states, name]);
    setNewState("");
    showMsg(`State '${name}' added successfully!`);
  };

  // EDIT STATE
  const handleSaveEditState = (oldVal) => {
    if (!editStateVal.trim()) return;
    const val = editStateVal.trim();
    setStates(states.map(s => s === oldVal ? val : s));
    setEditingState(null);
    showMsg(`State updated to '${val}'!`);
  };

  // DELETE STATE
  const handleDeleteState = (s) => {
    if (confirm(`Are you sure you want to delete state '${s}'?`)) {
      setStates(states.filter(item => item !== s));
      showMsg(`State '${s}' deleted!`);
    }
  };

  return (
    <div className="p-6 space-y-6 max-w-6xl mx-auto">
      {/* HEADER */}
      <div className="flex items-center justify-between bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <Globe className="text-blue-600 w-7 h-7" />
            Country & State Management (Super Admin)
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Full Control: Add, Edit, & Delete Countries & Indian States dynamically for the public website filters.
          </p>
        </div>
      </div>

      {message && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-4 rounded-lg flex items-center gap-2 font-medium animate-in fade-in duration-200">
          <CheckCircle className="w-5 h-5 text-emerald-600" />
          {message}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* 1. COUNTRY MANAGEMENT */}
        <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b pb-3">
            <h2 className="text-lg font-bold text-gray-800 flex items-center gap-2">
              <Globe className="w-5 h-5 text-blue-600" /> Managed Countries ({countries.length})
            </h2>
          </div>

          {/* ADD FORM */}
          <form onSubmit={handleAddCountry} className="flex gap-2">
            <input
              type="text"
              placeholder="Add new country (e.g. Canada)"
              value={newCountry}
              onChange={(e) => setNewCountry(e.target.value)}
              className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-blue-600"
            />
            <button
              type="submit"
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-1 transition-colors"
            >
              <Plus className="w-4 h-4" /> Add
            </button>
          </form>

          {/* COUNTRIES LIST WITH EDIT & DELETE */}
          <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
            {countries.map((c) => (
              <div key={c} className="flex items-center justify-between p-2.5 bg-gray-50 rounded-lg border border-gray-200 hover:border-blue-300 transition-colors">
                {editingCountry === c ? (
                  <div className="flex items-center gap-2 w-full">
                    <input
                      type="text"
                      value={editCountryVal}
                      onChange={(e) => setEditCountryVal(e.target.value)}
                      className="flex-1 border border-blue-500 rounded px-2 py-1 text-sm bg-white"
                    />
                    <button onClick={() => handleSaveEditCountry(c)} className="text-emerald-600 hover:text-emerald-700 p-1">
                      <Save className="w-4 h-4" />
                    </button>
                    <button onClick={() => setEditingCountry(null)} className="text-gray-500 hover:text-gray-700 p-1">
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <>
                    <span className="text-sm font-semibold text-gray-800 flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-blue-500"></span>
                      {c}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => { setEditingCountry(c); setEditCountryVal(c); }}
                        className="p-1 text-gray-500 hover:text-blue-600 rounded transition-colors"
                        title="Edit Country"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteCountry(c)}
                        className="p-1 text-gray-500 hover:text-red-600 rounded transition-colors"
                        title="Delete Country"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* 2. STATE MANAGEMENT */}
        <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b pb-3">
            <h2 className="text-lg font-bold text-gray-800 flex items-center gap-2">
              <MapPin className="w-5 h-5 text-orange-600" /> Managed States ({states.length})
            </h2>
          </div>

          {/* ADD FORM */}
          <form onSubmit={handleAddState} className="flex gap-2">
            <input
              type="text"
              placeholder="Add new state (e.g. Goa)"
              value={newState}
              onChange={(e) => setNewState(e.target.value)}
              className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-orange-600"
            />
            <button
              type="submit"
              className="bg-orange-600 hover:bg-orange-700 text-white px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-1 transition-colors"
            >
              <Plus className="w-4 h-4" /> Add State
            </button>
          </form>

          {/* STATES LIST WITH EDIT & DELETE */}
          <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
            {states.map((s) => (
              <div key={s} className="flex items-center justify-between p-2.5 bg-gray-50 rounded-lg border border-gray-200 hover:border-orange-300 transition-colors">
                {editingState === s ? (
                  <div className="flex items-center gap-2 w-full">
                    <input
                      type="text"
                      value={editStateVal}
                      onChange={(e) => setEditStateVal(e.target.value)}
                      className="flex-1 border border-orange-500 rounded px-2 py-1 text-sm bg-white"
                    />
                    <button onClick={() => handleSaveEditState(s)} className="text-emerald-600 hover:text-emerald-700 p-1">
                      <Save className="w-4 h-4" />
                    </button>
                    <button onClick={() => setEditingState(null)} className="text-gray-500 hover:text-gray-700 p-1">
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <>
                    <span className="text-sm font-semibold text-gray-800 flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-orange-500"></span>
                      {s}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => { setEditingState(s); setEditStateVal(s); }}
                        className="p-1 text-gray-500 hover:text-orange-600 rounded transition-colors"
                        title="Edit State"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteState(s)}
                        className="p-1 text-gray-500 hover:text-red-600 rounded transition-colors"
                        title="Delete State"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
