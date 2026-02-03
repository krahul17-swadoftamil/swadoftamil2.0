import { useEffect, useState } from "react";
import { fetchCombos, fetchSnacks, fetchMarketingOffers } from "../api";

export function useHomeData() {
  const [state, setState] = useState({
    combos: [],
    snacks: [],
    preparedItems: [],
    offers: [],
    loading: true,
    error: null,
  });

  useEffect(() => {
    async function loadData() {
      try {
        const [combos, snacks, offers] = await Promise.all([
          fetchCombos(),
          fetchSnacks(),
          fetchMarketingOffers(),
        ]);

        // Try to fetch prepared items from ItemsPage endpoint or API
        let preparedItems = [];
        try {
          const response = await fetch("/api/menu/prepared-items/");
          if (response.ok) {
            const data = await response.json();
            preparedItems = Array.isArray(data) ? data : data.results || [];
          }
        } catch (err) {
          console.warn("Failed to fetch prepared items:", err);
        }

        setState({
          combos: combos || [],
          snacks: snacks || [],
          preparedItems: preparedItems || [],
          offers: offers || [],
          loading: false,
          error: null,
        });
      } catch (error) {
        setState({
          combos: [],
          snacks: [],
          preparedItems: [],
          offers: [],
          loading: false,
          error: "Failed to load content. Please try again.",
        });
      }
    }

    loadData();
  }, []);

  return state;
}

export function useHomeUI() {
  const [ui, setUI] = useState({
    activeCombo: null,
    showAuth: false,
    showContextualSignIn: false,
  });

  return {
    ...ui,
    openCombo: (combo) => setUI(prev => ({ ...prev, activeCombo: combo })),
    closeCombo: () => setUI(prev => ({ ...prev, activeCombo: null })),
    openAuth: () => setUI(prev => ({ ...prev, showAuth: true })),
    closeAuth: () => setUI(prev => ({ ...prev, showAuth: false })),
    openContextualSignIn: () => setUI(prev => ({ ...prev, showContextualSignIn: true })),
    closeContextualSignIn: () => setUI(prev => ({ ...prev, showContextualSignIn: false })),
  };
}