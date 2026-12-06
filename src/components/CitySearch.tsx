"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useId, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { LuLoader2, LuMapPin, LuSearch } from "react-icons/lu";
import { cn } from "@/lib/format";
import { useDebounce } from "@/lib/useDebounce";
import { searchCities, type CitySuggestion } from "@/lib/weather";
import { chipSurface } from "./ui/Glass";

const MIN_CHARS = 2;
const DEBOUNCE_MS = 350;

interface CitySearchProps {
  /** Plain text search (Enter with nothing highlighted). */
  onSearch: (city: string) => void;
  /** A suggestion was picked. */
  onSelect: (city: CitySuggestion) => void;
}

/** Bold the part of the name that matches what was typed. */
function Highlight({ text, query }: { text: string; query: string }) {
  const i = text.toLowerCase().indexOf(query.toLowerCase());
  if (!query || i < 0) return <>{text}</>;
  return (
    <>
      {text.slice(0, i)}
      <mark className="bg-transparent font-bold text-fg">{text.slice(i, i + query.length)}</mark>
      {text.slice(i + query.length)}
    </>
  );
}

export default function CitySearch({ onSearch, onSelect }: CitySearchProps) {
  const [text, setText] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const listId = useId();

  const typed = text.trim();
  // The API is only called once typing pauses, never on every key press.
  const debounced = useDebounce(typed, DEBOUNCE_MS);
  const enabled = debounced.length >= MIN_CHARS;

  const { data: suggestions = [], isFetching, isError } = useQuery({
    queryKey: ["cities", debounced.toLowerCase()],
    // React Query passes an AbortSignal, so a stale request is cancelled when the term changes.
    queryFn: ({ signal }) => searchCities(debounced, signal),
    enabled,
    staleTime: 10 * 60 * 1000,
    placeholderData: keepPreviousData,
    retry: 1,
  });

  const waiting = typed !== debounced || isFetching;
  const list = typed.length >= MIN_CHARS ? suggestions : [];
  const showEmpty = enabled && !waiting && !isError && list.length === 0 && typed === debounced;
  const showList = open && typed.length >= MIN_CHARS && (list.length > 0 || showEmpty || isError);

  useEffect(() => setActive(-1), [suggestions]);

  const choose = (city: CitySuggestion) => {
    setText(city.name);
    setOpen(false);
    inputRef.current?.blur();
    onSelect(city);
  };

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (open && active >= 0 && list[active]) return choose(list[active]);
    if (typed) {
      setOpen(false);
      inputRef.current?.blur();
      onSearch(typed);
    }
  };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown" && list.length) {
      e.preventDefault();
      setOpen(true);
      setActive((i) => (i + 1) % list.length);
    } else if (e.key === "ArrowUp" && list.length) {
      e.preventDefault();
      setOpen(true);
      setActive((i) => (i <= 0 ? list.length - 1 : i - 1));
    } else if (e.key === "Escape") {
      setOpen(false);
      setActive(-1);
    }
  };

  const optionId = (i: number) => `${listId}-opt-${i}`;

  return (
    <form
      onSubmit={submit}
      role="search"
      className={cn("relative ml-auto flex min-w-0 max-w-[440px] flex-1 items-center gap-2 rounded-full py-1 pl-3.5 pr-1 sm:pl-4", chipSurface)}
    >
      <LuSearch className="hidden h-[18px] w-[18px] flex-none text-muted sm:block" aria-hidden />
      <input
        ref={inputRef}
        type="text"
        size={1}
        value={text}
        onChange={(e) => {
          setText(e.target.value);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onKeyDown={onKeyDown}
        placeholder="Search city…"
        aria-label="Search city"
        autoComplete="off"
        spellCheck={false}
        role="combobox"
        aria-autocomplete="list"
        aria-expanded={showList}
        aria-controls={listId}
        aria-activedescendant={showList && active >= 0 ? optionId(active) : undefined}
        className="min-w-0 flex-1 border-0 bg-transparent py-2 text-[15px] outline-none placeholder:text-muted"
      />
      <AnimatePresence>
        {waiting && typed.length >= MIN_CHARS && open && (
          <motion.span
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1, rotate: 360 }}
            exit={{ opacity: 0, scale: 0.6 }}
            transition={{ rotate: { duration: 0.9, repeat: Infinity, ease: "linear" }, default: { duration: 0.15 } }}
            className="grid flex-none place-items-center text-muted"
            aria-hidden
          >
            <LuLoader2 className="h-4 w-4" />
          </motion.span>
        )}
      </AnimatePresence>
      <motion.button
        type="submit"
        aria-label="Search"
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.92 }}
        transition={{ type: "spring", stiffness: 400, damping: 17 }}
        className="grid place-items-center rounded-full bg-accent p-[9px] text-sm font-semibold text-on-accent transition-colors duration-500 sm:px-4 sm:py-2"
      >
        <span className="hidden sm:inline">Search</span>
        <LuSearch className="h-4 w-4 sm:hidden" strokeWidth={2.6} aria-hidden />
      </motion.button>

      <AnimatePresence>
        {showList && (
          <motion.ul
            id={listId}
            role="listbox"
            aria-label="City suggestions"
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.98 }}
            transition={{ type: "spring", stiffness: 420, damping: 30 }}
            // Near-opaque: a blur inside the header's own blur can't see the page behind it.
            className="absolute left-0 right-0 top-[calc(100%+10px)] z-30 min-w-[16rem] origin-top overflow-hidden rounded-[20px] border border-card-border bg-white/95 p-1.5 shadow-glass dark:bg-[#0a0e1a]/95"
          >
            {isError ? (
              <li className="px-3 py-2.5 text-sm text-muted">Couldn&apos;t load suggestions. Press Enter to search anyway.</li>
            ) : showEmpty ? (
              <li className="px-3 py-2.5 text-sm text-muted">No cities match “{typed}”</li>
            ) : (
              list.map((city, i) => (
                <motion.li
                  key={`${city.lat},${city.lon}`}
                  id={optionId(i)}
                  role="option"
                  aria-selected={i === active}
                  initial={{ opacity: 0, x: -6 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.03 }}
                  // mousedown + preventDefault: pick before the input's blur closes the list.
                  onMouseDown={(e) => {
                    e.preventDefault();
                    choose(city);
                  }}
                  onMouseEnter={() => setActive(i)}
                  className={cn(
                    "flex cursor-pointer items-center gap-3 rounded-[14px] px-3 py-2.5 transition-colors",
                    i === active && "bg-black/5 dark:bg-white/10",
                  )}
                >
                  <LuMapPin className="h-4 w-4 flex-none text-accent" aria-hidden />
                  <span className="min-w-0 flex-1 truncate text-[15px] text-fg">
                    <Highlight text={city.name} query={typed} />
                    {city.state && <span className="text-muted">, {city.state}</span>}
                  </span>
                  <span className="flex-none rounded-md bg-black/5 px-1.5 py-0.5 text-[11px] font-semibold tracking-wide text-muted dark:bg-white/10">
                    {city.country}
                  </span>
                </motion.li>
              ))
            )}
          </motion.ul>
        )}
      </AnimatePresence>
    </form>
  );
}
