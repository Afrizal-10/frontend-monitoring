"use client";

import {useMemo, useState} from "react";
import {Search, X, ServerOff, ChevronLeft, ChevronRight} from "lucide-react";

import RackCard from "./RackCard";
import RackDetailModal from "./RackDetailModal";
import {useTemperatureHistory} from "@/hooks/useTemperatureHistory";
import type {Rack} from "@/types";

interface RackGridProps {
  racks: Rack[];
}

const ITEMS_PER_PAGE = 10;

export default function RackGrid({racks}: RackGridProps) {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [selectedRack, setSelectedRack] = useState<Rack | null>(null);

  const {data: history} = useTemperatureHistory(selectedRack?.rack);

  const filteredRacks = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    if (!keyword) return racks;

    return racks.filter((r) => r.rack.toLowerCase().includes(keyword));
  }, [racks, search]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredRacks.length / ITEMS_PER_PAGE),
  );

  const currentPage = Math.min(page, totalPages);

  const paginatedRacks = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;

    return filteredRacks.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredRacks, currentPage]);

  const handleSearchChange = (value: string) => {
    setSearch(value);
    setPage(1);
  };

  return (
    <>
      <div className="space-y-6">
        {/* Search */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:max-w-xs">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

            <input
              value={search}
              onChange={(e) => handleSearchChange(e.target.value)}
              placeholder="Cari rack..."
              className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-9 text-sm"
            />

            {search && (
              <button
                onClick={() => handleSearchChange("")}
                className="absolute right-3 top-1/2 -translate-y-1/2"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <span className="text-sm text-slate-500">
            {filteredRacks.length} dari {racks.length} rack
          </span>
        </div>

        {/* Card */}
        {paginatedRacks.length > 0 ? (
          <div className="grid gap-6 xl:grid-cols-2">
            {paginatedRacks.map((rack) => (
              <div
                key={rack.rack}
                onClick={() => setSelectedRack(rack)}
                className="cursor-pointer transition hover:scale-[1.01]"
              >
                <RackCard
                  rack={rack.rack}
                  top={rack.topTemperature}
                  middle={rack.middleTemperature}
                  bottom={rack.bottomTemperature}
                  updatedAt={rack.updatedAt}
                  temperatureStatus={rack.temperatureStatus}
                />
              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed py-16">
            <ServerOff className="mb-3 h-8 w-8 text-slate-300" />
            <p>Rack tidak ditemukan</p>
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-2">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
            >
              <ChevronLeft />
            </button>

            {Array.from({length: totalPages}, (_, i) => i + 1).map((num) => (
              <button key={num} onClick={() => setPage(num)}>
                {num}
              </button>
            ))}

            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
            >
              <ChevronRight />
            </button>
          </div>
        )}
      </div>

      <RackDetailModal
        rack={selectedRack}
        open={selectedRack !== null}
        onClose={() => setSelectedRack(null)}
        history={history}
      />
    </>
  );
}
