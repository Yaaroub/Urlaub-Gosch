"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  useTransition,
} from "react";

import Image from "next/image";
import CustomerStayPrice from "./CustomerStayPrice";
import Link from "next/link";

import { MapPin, Heart, Tag, Check, RotateCcw, SlidersHorizontal, PawPrint, Users } from "lucide-react";
import { useRouter } from "next/navigation";
import { getQuickFilterResults } from "@/lib/quick-filters";

const EMPTY_PROPERTIES = [];

import useFavorites from "@/hooks/useFavorites";

import FavButton from "@/components/FavButton";
import HuggedHeartIcon from "@/components/HuggedHeartIcon";
import LastMinuteBadge from "@/components/LastMinuteBadge";

import {
  getAmenityIcon,
  normalizeAmenityName,
} from "@/lib/amenity-icons";

/*
 * Gibt nur den Straßennamen zurück.
 *
 * Beispiele:
 *
 * "Strandstraße 27"
 * -> "Strandstraße"
 *
 * "Am Deich 12a"
 * -> "Am Deich"
 *
 * "Hauptstraße 12-14"
 * -> "Hauptstraße"
 *
 * "Strandstraße 27, Grömitz"
 * -> "Strandstraße"
 */
function getStreetName(
  address = "",
) {
  const normalized =
    String(address).trim();

  if (!normalized) {
    return "";
  }

  /*
   * Falls zusätzlich Ort / PLZ
   * mit Komma gespeichert wurde,
   * nur den ersten Teil verwenden.
   */
  const streetPart =
    normalized
      .split(",")[0]
      .trim();

  /*
   * Hausnummer am Ende entfernen.
   *
   * Unterstützt z. B.:
   * 12
   * 12a
   * 12 A
   * 12-14
   * 12a-14b
   * 12/14
   */
  return streetPart
    .replace(
      /\s+\d+(?:\s*[a-zA-Z])?(?:\s*[-–/]\s*\d+(?:\s*[a-zA-Z])?)?\s*$/,
      "",
    )
    .trim();
}

function sortByFavoritesFirst(
  list,
  favSet,
) {
  if (
    !favSet ||
    favSet.size === 0
  ) {
    return list;
  }

  return list
    .map(
      (item, index) => ({
        item,
        index,

        isFav: favSet.has(
          String(item.id),
        )
          ? 1
          : 0,
      }),
    )
    .sort((a, b) => {
      if (
        a.isFav !== b.isFav
      ) {
        return (
          b.isFav -
          a.isFav
        );
      }

      return (
        a.index -
        b.index
      );
    })
    .map(
      ({ item }) =>
        item,
    );
}

function QuickFilter({ checked, onChange, label, description, count, icon: Icon, disabled = false }) {
  return (
    <button type="button" onClick={() => onChange(!checked)} disabled={disabled}
      aria-pressed={checked} aria-label={label + (count === null ? ", wird geladen" : ", " + count + " passende Unterkünfte")}
      className={[
        "relative flex min-h-20 items-center gap-3 rounded-xl border p-3 text-left transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2 disabled:cursor-wait disabled:opacity-60 motion-reduce:transition-none",
        checked ? "border-sky-600 bg-sky-50 text-sky-950 shadow-sm" : "border-slate-200 bg-white text-slate-700 hover:border-sky-300 hover:bg-sky-50/40",
      ].join(" ")}>
      <span aria-hidden="true" className={"flex h-9 w-9 shrink-0 items-center justify-center rounded-lg " + (checked ? "bg-sky-600 text-white" : "bg-slate-100 text-slate-500")}><Icon className="h-4 w-4" /></span>
      <span className="min-w-0 flex-1"><span className="block text-sm font-semibold">{label}</span><span className="mt-0.5 block text-[11px] leading-4 text-slate-500">{description}</span></span>
      <span aria-hidden="true" className="flex shrink-0 flex-col items-end gap-1"><span className={"min-w-6 rounded-md px-1.5 py-0.5 text-center text-xs font-bold tabular-nums " + (checked ? "bg-sky-100 text-sky-800" : "bg-slate-100 text-slate-600")}>{count ?? "…"}</span><span className="flex h-4 w-4 items-center justify-center">{checked && <Check className="h-3.5 w-3.5 text-sky-700" />}</span></span>
    </button>
  );
}

export default function PropertyGridClient({
  items,
  showAvailabilityBadge = false,
  arrival,
  departure,
  controls = true,
  lastMinuteDiscounts = {},
  desktopColumns = 3,
  initialKuschelwochen = false,
}) {
  const router = useRouter();
  const [visibleCount, setVisibleCount] = useState(12);
  const [isUpdating, startTransition] = useTransition();
  const {
    ready,
    favorites,
  } = useFavorites();

  const [
    onlyFavs,
    setOnlyFavs,
  ] = useState(false);

  const [
    favFirst,
    setFavFirst,
  ] = useState(true);

  const [
    onlyLastMinute,
    setOnlyLastMinute,
  ] = useState(false);

  const [
    onlyKuschelwochen,
    setOnlyKuschelwochen,
  ] = useState(
    Boolean(initialKuschelwochen),
  );

  /*
   * Snapshot für die Favoriten-Sortierung.
   *
   * Dadurch springen Karten nicht sofort
   * während eines Favoriten-Klicks herum.
   */
  const [
    favSortSnapshot,
    setFavSortSnapshot,
  ] = useState(
    () => new Set(),
  );

  const snapshotInitializedRef =
    useRef(false);

  const properties =
    Array.isArray(items)
      ? items
      : EMPTY_PROPERTIES;

  /*
   * Auf der Startseite sitzt das Grid
   * zwischen zwei Sidebars.
   *
   * Deshalb dort 2 Spalten.
   */
  const gridClassName =
    desktopColumns === 3
      ? "grid grid-cols-1 gap-5 sm:grid-cols-2"
      : "grid grid-cols-1 gap-5 min-[640px]:grid-cols-2 min-[1024px]:grid-cols-3 min-[2200px]:grid-cols-4";

  const imageSizes =
    desktopColumns === 2
      ? "(min-width: 2200px) 340px, (min-width: 1800px) 360px, (min-width: 1536px) 320px, (min-width: 1280px) 380px, (min-width: 640px) 50vw, 100vw"
      : "(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw";

  useEffect(() => {
    if (
      !ready ||
      snapshotInitializedRef.current
    ) {
      return;
    }

    setFavSortSnapshot(
      new Set(
        favorites,
      ),
    );

    snapshotInitializedRef.current =
      true;
  }, [
    ready,
    favorites,
  ]);

  function handleFavFirstChange(
    nextChecked,
  ) {
    setFavFirst(
      nextChecked,
    );

    if (
      nextChecked &&
      ready
    ) {
      setFavSortSnapshot(
        new Set(
          favorites,
        ),
      );
    }
  }

  /*
   * Unterstützt jetzt:
   *
   * Prozent:
   * {
   *   discountType: "PERCENT",
   *   discount: 20
   * }
   *
   * Fester Betrag:
   * {
   *   discountType: "FIXED",
   *   discountAmount: 25
   * }
   */
  const lastMinuteMap =
    useMemo(() => {
      const map =
        new Map();

      if (
        !lastMinuteDiscounts ||
        typeof lastMinuteDiscounts !==
          "object"
      ) {
        return map;
      }

      for (const [
        propertyId,
        rawOffer,
      ] of Object.entries(
        lastMinuteDiscounts,
      )) {
        /*
         * Rückwärtskompatibel:
         * alte Form:
         *
         * "21": 20
         */
        if (
          typeof rawOffer ===
            "number" ||
          typeof rawOffer ===
            "string"
        ) {
          const discount =
            Number(
              rawOffer,
            ) || 0;

          if (
            discount > 0
          ) {
            map.set(
              String(
                propertyId,
              ),
              {
                discountType:
                  "PERCENT",

                discount,

                discountAmount:
                  0,
              },
            );
          }

          continue;
        }

        if (
          !rawOffer ||
          typeof rawOffer !==
            "object"
        ) {
          continue;
        }

        const discountType =
          rawOffer.discountType ===
          "FIXED"
            ? "FIXED"
            : "PERCENT";

        const discount =
          Number(
            rawOffer.discount,
          ) || 0;

        const discountAmount =
          Number(
            rawOffer.discountAmount,
          ) || 0;

        const valid =
          discountType ===
          "FIXED"
            ? discountAmount >
              0
            : discount > 0;

        if (!valid) {
          continue;
        }

        map.set(
          String(
            propertyId,
          ),
          {
            discountType,
            discount,
            discountAmount,
          },
        );
      }

      return map;
    }, [
      lastMinuteDiscounts,
    ]);

  const { results, counts } = useMemo(() => getQuickFilterResults(properties, {
    onlyFavs, onlyLastMinute, onlyKuschelwochen, ready, favorites, lastMinuteMap,
  }), [properties, onlyFavs, onlyLastMinute, onlyKuschelwochen, ready, favorites, lastMinuteMap]);

  const filtered = useMemo(() => favFirst && ready
    ? sortByFavoritesFirst(results, favSortSnapshot) : results,
    [results, favFirst, ready, favSortSnapshot]);
  useEffect(() => { setVisibleCount(12); }, [properties, onlyFavs, onlyLastMinute, onlyKuschelwochen, favFirst, arrival, departure]);
  const activeCount = Number(onlyFavs) + Number(onlyLastMinute) + Number(onlyKuschelwochen);

  useEffect(() => {
    setOnlyKuschelwochen(Boolean(initialKuschelwochen));
  }, [initialKuschelwochen]);

  function refreshFavoriteOrder() {
    if (ready) setFavSortSnapshot(new Set(favorites));
  }

  function clearKuschelwochenQuery() {
    if (!initialKuschelwochen) return;
    const url = new URL(window.location.href);
    url.searchParams.delete("kuschelwochen");
    startTransition(() => router.replace(url.pathname + url.search + url.hash, { scroll: false }));
  }

  function resetQuickFilters() {
    setOnlyFavs(false);
    setOnlyLastMinute(false);
    setOnlyKuschelwochen(false);
    refreshFavoriteOrder();
    clearKuschelwochenQuery();
  }

  return (
    <>
      {controls && (
        <section aria-label="Schnellfilter" className="mb-5 rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
          <div className="mb-4 flex min-h-11 items-center justify-between gap-3">
            <div className="flex items-center gap-2"><SlidersHorizontal aria-hidden="true" className="h-4 w-4 text-sky-700" /><h2 className="text-sm font-semibold text-slate-900">Schnellfilter</h2>{activeCount > 0 && <span className="rounded-full bg-sky-100 px-2 py-0.5 text-[10px] font-semibold text-sky-800">{activeCount} aktiv</span>}</div>
            {activeCount > 0 && <button type="button" onClick={resetQuickFilters} disabled={isUpdating} className="inline-flex min-h-11 items-center gap-1.5 rounded-lg px-2 text-xs font-medium text-slate-500 hover:bg-slate-50 hover:text-sky-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-500"><RotateCcw className="h-3.5 w-3.5" />Zurücksetzen</button>}
          </div>
          <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,190px),1fr))] gap-2">
            {(onlyFavs || !ready || counts.favorites > 0) && <QuickFilter checked={onlyFavs} onChange={(value) => { setOnlyFavs(value); refreshFavoriteOrder(); }} label="Favoriten" description="Ihre gemerkten Unterkünfte" count={ready ? counts.favorites : null} icon={Heart} disabled={!ready} />}
            {(onlyLastMinute || counts.lastMinute > 0) && <QuickFilter checked={onlyLastMinute} onChange={(value) => { setOnlyLastMinute(value); refreshFavoriteOrder(); }} label="Last-Minute" description="Unterkünfte mit Angebot" count={counts.lastMinute} icon={Tag} />}
            <QuickFilter checked={onlyKuschelwochen} onChange={(value) => { setOnlyKuschelwochen(value); refreshFavoriteOrder(); if (!value) clearKuschelwochenQuery(); }} label="Kuschelwochen" description="Teilnehmende Unterkünfte" count={counts.kuschelwochen} icon={HuggedHeartIcon} disabled={isUpdating} />
          </div>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-3 border-t border-slate-100 pt-3">
            <p role="status" aria-live="polite" aria-atomic="true" className="text-xs text-slate-500">{isUpdating ? "Ergebnisse werden aktualisiert …" : <><strong className="font-semibold tabular-nums text-slate-900">{filtered.length}</strong> von {properties.length} Unterkünften{activeCount > 1 ? " · Filter kombiniert" : ""}</>}</p>
            <label className="inline-flex items-center gap-2 text-xs text-slate-500">Sortierung
              <select value={favFirst ? "favorites" : "default"} disabled={!ready || onlyFavs} onChange={(event) => handleFavFirstChange(event.target.value === "favorites")} className="min-h-10 rounded-lg border border-slate-200 bg-white px-2 text-xs font-medium text-slate-700 outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-100 disabled:opacity-50">
                <option value="favorites">Favoriten zuerst</option><option value="default">Standardreihenfolge</option>
              </select>
            </label>
          </div>
        </section>
      )}

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-5 py-8 text-center">
          <p className="font-semibold text-slate-800">Keine Unterkunft passt zu dieser Auswahl.</p>
          <p className="mt-2 text-sm text-slate-500">{onlyFavs ? "Merken Sie Unterkünfte über das Herz oder entfernen Sie einen Schnellfilter." : "Entfernen Sie einen Schnellfilter oder passen Sie Ihre Suche an."}</p>
          {controls && activeCount > 0 && <button type="button" onClick={resetQuickFilters} disabled={isUpdating} className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-lg bg-sky-600 px-4 text-sm font-semibold text-white hover:bg-sky-500"><RotateCcw className="h-4 w-4" />Schnellfilter zurücksetzen</button>}
        </div>
      ) : (
        <div
          className={
            gridClassName
          }
          aria-label="Ferienunterkünfte"
          aria-busy={isUpdating}
        >
          {filtered.slice(0, visibleCount).map(
            (property) => {
              const lastMinuteOffer =
                lastMinuteMap.get(
                  String(
                    property.id,
                  ),
                );

              const amenities =
                Array.isArray(
                  property.amenities,
                )
                  ? property.amenities
                  : [];

              const imageUrl =
                getSafeImageUrl(
                  property,
                );

              const streetName =
                getStreetName(
                  property.address,
                );

              return (
                <article
                  key={
                    property.id
                  }
                  className={[
                    "group relative overflow-hidden rounded-2xl bg-white",
                    "border border-slate-200 shadow-sm",
                    "transition-[border-color,box-shadow] duration-200 ease-out",
                    "hover:border-slate-300 hover:shadow-[0_14px_34px_rgba(15,23,42,0.08)]",
                  ].join(
                    " ",
                  )}
                >
                  <FavButton
                    id={
                      property.id
                    }
                    className="absolute right-3 top-3 z-20"
                  />

                  {lastMinuteOffer !=
                    null && (
                    <LastMinuteBadge
                      discountType={
                        lastMinuteOffer.discountType
                      }
                      discount={
                        lastMinuteOffer.discount
                      }
                      discountAmount={
                        lastMinuteOffer.discountAmount
                      }
                    />
                  )}

                  <Link
                    href={`/unterkuenfte/${property.slug}${arrival && departure ? `?arrival=${arrival}&departure=${departure}` : ""}`}
                    className="block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/60"
                  >
                    <div className="relative overflow-hidden bg-slate-100">
                      {imageUrl ? (
                        <Image
                          src={
                            imageUrl
                          }
                          alt={
                            property
                              .images?.[0]
                              ?.alt ||
                            property.title ||
                            ""
                          }
                          width={
                            640
                          }
                          height={
                            480
                          }
                          sizes={
                            imageSizes
                          }
                          className={[
                            "aspect-[4/3] w-full object-cover",
                            "transition duration-300 ease-out",
                            "group-hover:brightness-[0.97]",
                          ].join(
                            " ",
                          )}
                        />
                      ) : (
                        <div className="grid aspect-[4/3] w-full place-items-center bg-slate-100 text-sm text-slate-400">
                          Kein Bild
                        </div>
                      )}

                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/[0.10] via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

                      {showAvailabilityBadge && (
                        <span className="absolute left-3 top-3 rounded-full bg-emerald-600 px-2 py-1 text-xs font-medium text-white shadow-sm">
                          Verfügbar
                        </span>
                      )}
                    </div>

                    <div className="p-4">
                      <h3 className="line-clamp-2 text-base font-semibold leading-snug text-slate-900 transition-colors duration-200 group-hover:text-slate-950">
                        {
                          property.title
                        }
                      </h3>

                      {/* STRASSENNAME OHNE HAUSNUMMER */}

                      {streetName ? (
                        <div className="mt-2 flex items-start gap-1.5 text-sm text-slate-700">
                          <MapPin
                            aria-hidden="true"
                            className="mt-0.5 h-4 w-4 shrink-0 text-sky-600"
                          />

                          <span className="line-clamp-1 font-medium">
                            {
                              streetName
                            }
                          </span>
                        </div>
                      ) : null}

                      {/* ORT */}

                      {property.location ? (
                        <p
                          className={
                            streetName
                              ? "mt-0.5 pl-[22px] text-sm text-slate-500"
                              : "mt-1 text-sm text-slate-600"
                          }
                        >
                          {
                            property.location
                          }
                        </p>
                      ) : null}

                      {amenities.length >
                        0 && (
                        <div className="mt-3 flex items-center gap-2 text-slate-500">
                          {uniqueAmenities(
                            amenities,
                          ).map(
                            (
                              amenity,
                              index,
                            ) => {
                              const Icon =
                                getAmenityIcon(
                                  amenity.name,
                                );

                              return (
                                <IconWithTip
                                  key={
                                    amenity.id ??
                                    amenity.name
                                  }
                                  label={amenity.name}
                                  align={index < 3 ? "left" : "right"}
                                >
                                  <Icon className="h-4 w-4" />
                                </IconWithTip>
                              );
                            },
                          )}
                        </div>
                      )}

                      <div className="mt-4 flex items-end justify-between gap-3 border-t border-slate-100 pt-3">
                        <div className="flex items-center gap-2 text-xs text-slate-500">
                          {property.maxPersons ? (
                            <span className="inline-flex items-center gap-1">
                              <Users className="h-3.5 w-3.5" aria-hidden="true" />
                              bis {property.maxPersons}
                            </span>
                          ) : null}
                          {property.dogsAllowed ? (
                            <IconWithTip label="Hunde erlaubt" align="left" tone="amber">
                              <PawPrint className="h-3.5 w-3.5" />
                            </IconWithTip>
                          ) : null}
                          {property.kuschelwochenEnabled === true ? (
                            <IconWithTip label="Ostsee-Kuschelwochen: Gratisnächte bei 7 oder 14 Nächten" align="left" tone="rose">
                              <HuggedHeartIcon className="h-3.5 w-3.5" />
                            </IconWithTip>
                          ) : null}
                        </div>
                        <PriceFrom value={property.minNightlyPrice} />
                      </div>
                    </div>
                  </Link>
                  {arrival && departure && <div className="px-4 pb-4"><CustomerStayPrice key={`${property.id}-${arrival}-${departure}`} propertyId={property.id} arrival={arrival} departure={departure} /></div>}
                </article>
              );
            },
          )}
        </div>
      )}
      {filtered.length > visibleCount && <div className="mt-6 text-center"><p className="mb-3 text-xs text-slate-500">{visibleCount} von {filtered.length} Unterkünften angezeigt</p><button type="button" onClick={() => setVisibleCount((count) => count + 12)} className="min-h-11 rounded-full border border-sky-200 bg-white px-6 text-sm font-semibold text-sky-700 hover:bg-sky-50">Weitere Unterkünfte anzeigen</button></div>}
    </>
  );
}

function getSafeImageUrl(
  property,
) {
  const url =
    property.images?.[0]
      ?.url;

  if (
    !url ||
    typeof url !==
      "string"
  ) {
    return null;
  }

  return url;
}

function uniqueAmenities(
  amenities,
) {
  const seen =
    new Set();

  const list = [];

  for (
    const amenity of
    amenities
  ) {
    const key =
      normalizeAmenityName(
        amenity?.name,
      );

    if (
      !key ||
      seen.has(key)
    ) {
      continue;
    }

    seen.add(key);

    list.push(
      amenity,
    );

    if (
      list.length >= 6
    ) {
      break;
    }
  }

  return list;
}

/** Small round icon with a text label shown on hover (and to screen readers). */
function IconWithTip({ label, children, align = "left", tone = "slate" }) {
  const tones = {
    slate: "bg-slate-50 text-slate-500 ring-slate-200/80",
    amber: "bg-amber-50 text-amber-700 ring-amber-200/80",
    rose: "bg-rose-50 text-rose-600 ring-rose-200/80",
  };
  return (
    <span
      className={"group/tip relative inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full ring-1 " + (tones[tone] || tones.slate)}
      aria-label={label}
      role="img"
    >
      {children}
      <span
        aria-hidden="true"
        className={[
          "pointer-events-none absolute bottom-full z-30 mb-2 w-max max-w-[220px] rounded-lg bg-slate-900 px-2.5 py-1.5 text-[11px] font-medium leading-4 text-white opacity-0 shadow-lg transition-opacity duration-150 group-hover/tip:opacity-100",
          align === "right" ? "right-0" : "left-0",
        ].join(" ")}
      >
        {label}
      </span>
    </span>
  );
}

function PriceFrom({ value }) {
  const price = Number(value);
  if (!Number.isFinite(price) || price <= 0) {
    return <span className="text-xs font-medium text-slate-500">Preis auf Anfrage</span>;
  }
  return (
    <span className="text-right leading-tight">
      <span className="block text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-400">ab</span>
      <span className="text-lg font-bold tabular-nums text-slate-950">
        {new Intl.NumberFormat("de-DE", { maximumFractionDigits: 0 }).format(Math.round(price))} €
      </span>
      <span className="text-xs font-medium text-slate-500"> / Nacht</span>
    </span>
  );
}
