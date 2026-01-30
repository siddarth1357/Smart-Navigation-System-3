import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { Search, MapPin, Loader2 } from 'lucide-react';

const SearchInput = ({ label, placeholder, onSelect, icon: Icon, color, value }) => {
    const [query, setQuery] = useState(value || '');
    const [suggestions, setSuggestions] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [showDropdown, setShowDropdown] = useState(false);
    const dropdownRef = useRef(null);
    const timeoutRef = useRef(null);

    useEffect(() => {
        if (value) setQuery(value);
    }, [value]);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setShowDropdown(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleSearch = async (val) => {
        if (val.length < 3) {
            setSuggestions([]);
            return;
        }

        setIsLoading(true);
        try {
            const response = await axios.get(
                `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(val + ', Chennai, Tamil Nadu, India')}&limit=6`
            );
            setSuggestions(response.data);
            setShowDropdown(true);
        } catch (error) {
            console.error('Search error:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const onChange = (e) => {
        const val = e.target.value;
        setQuery(val);

        if (timeoutRef.current) clearTimeout(timeoutRef.current);
        timeoutRef.current = setTimeout(() => handleSearch(val), 400);
    };

    return (
        <div className="search-container" style={{ position: 'relative', width: '100%' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px', fontSize: '14px', fontWeight: '500' }}>
                <Icon size={16} color={color} /> {label}
            </label>
            <div style={{ position: 'relative' }}>
                <input
                    type="text"
                    value={query}
                    onChange={onChange}
                    placeholder={placeholder}
                    className="glass"
                    onFocus={() => query.length >= 3 && setShowDropdown(true)}
                    style={{ width: '100%', padding: '10px 35px 10px 12px', borderRadius: '8px', color: 'var(--text)', outline: 'none' }}
                />
                <div style={{ position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)' }}>
                    {isLoading ? <Loader2 size={16} className="animate-spin" /> : <Search size={16} color="var(--text-muted)" />}
                </div>
            </div>

            {showDropdown && suggestions.length > 0 && (
                <div
                    ref={dropdownRef}
                    className="glass"
                    style={{
                        position: 'absolute',
                        top: '100%',
                        left: 0,
                        right: 0,
                        zIndex: 2000,
                        marginTop: '4px',
                        borderRadius: '8px',
                        maxHeight: '250px',
                        overflowY: 'auto',
                        border: '1px solid var(--glass-border)'
                    }}
                >
                    {suggestions.map((item, idx) => (
                        <div
                            key={idx}
                            onClick={() => {
                                setQuery(item.display_name.split(',')[0]);
                                setShowDropdown(false);
                                onSelect(item);
                            }}
                            style={{
                                padding: '10px 12px',
                                cursor: 'pointer',
                                borderBottom: idx !== suggestions.length - 1 ? '1px solid var(--glass-border)' : 'none',
                                fontSize: '13px'
                            }}
                            className="suggestion-item"
                        >
                            <div style={{ fontWeight: '500' }}>{item.display_name.split(',')[0]}</div>
                            <div style={{ fontSize: '11px', color: 'var(--text-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                {item.display_name.split(',').slice(1, 3).join(',')}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default SearchInput;
