"use client";

import { PreviousShow } from "./live-shows";
import KineticType from "./kinetic-type";
import VideoHero from "./video-hero";
import { createHeroMotion } from "./hero-motion";
import { Menu, ArrowDown, ArrowLeft, ArrowRight, ArrowUp, ArrowUpRight, Minus, Plus, ShoppingBag, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { priceOf, products, type HeroDetail, type Product } from "./products";

type BagItem = { product: Product; variant: string; quantity: number };
type Fit = { variant: string; quantity: number };

const number = (value: number) => String(value).padStart(2, "0");

function ProductImage({ product, hero = false, eager = false }: {
  product: Product;
  hero?: boolean;
  eager?: boolean;
}) {
  return (
    <Image
      src={product.localImage}
      alt={hero ? product.alt : ""}
      fill
      unoptimized
      loading={eager ? "eager" : "lazy"}
      fetchPriority={hero && product === products[0] ? "high" : undefined}
      draggable={false}
      onError={({ currentTarget }) => {
        if (currentTarget.getAttribute("src") !== product.image) {
          currentTarget.src = product.image;
        }
      }}
    />
  );
}

function DetailImage({ detail }: { detail: HeroDetail }) {
  if (!detail.frame) {
    return <Image src={"/hero/" + detail.asset + ".webp"} alt="" width={180} height={180}
      draggable={false} unoptimized loading="eager" />;
  }
  const [x, y, width, height] = detail.frame;
  return (
    <div className="ice-window" style={{
      aspectRatio: width / height,
      clipPath: detail.mask ? `polygon(${detail.mask})` : undefined,
    }}>
      <Image src="/hero/winter.png" alt="" width={1673} height={940} draggable={false}
        unoptimized loading="eager" style={{
          width: `${81000 / width}%`, left: `${-100 * x / width}%`, top: `${-100 * y / height}%`,
        }} />
    </div>
  );
}

export default function Storefront() {
  const [selected, setSelected] = useState(0);
  const [fits, setFits] = useState<Fit[]>(() => products.map((product) => ({
    variant: product.defaultVariant, quantity: 1,
  })));
  const [bag, setBag] = useState<BagItem[]>([]);
  const [notice, setNotice] = useState("");
  const hero = useRef<HTMLElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const stageBounds = useRef<DOMRect | null>(null);
  const motion = useRef<ReturnType<typeof createHeroMotion> | null>(null);
  const gesture = useRef<{ id: number; x: number; y: number } | null>(null);

  useEffect(() => {
    const controller = createHeroMotion(hero.current!, setSelected);
    motion.current = controller;
    return () => {
      controller.destroy();
      motion.current = null;
    };
  }, []);

  function step(direction: number) {
    motion.current?.step(direction);
  }

  function selectIndex(index: number) {
    motion.current?.selectIndex(index);
  }

  function resetHome() {
    dialog.current?.close();
    gesture.current = null;
    setNotice("");
    motion.current?.reset();
    window.history.replaceState(window.history.state, "", "/home");
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  function startDrag(event: PointerEvent<HTMLElement>) {
    if (!event.isPrimary || event.button !== 0) return;
    gesture.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function moveDrag(event: PointerEvent<HTMLElement>) {
    const start = gesture.current;
    if (start?.id === event.pointerId) {
      const offset = (event.clientX - start.x) * 0.3;
      motion.current?.move(Math.max(-30, Math.min(30, offset)), 0);
    } else if (event.pointerType === "mouse" && stageBounds.current && event.currentTarget.classList.contains("product-stage")) {
      const box = stageBounds.current;
      motion.current?.move(
        ((event.clientX - box.left) / box.width - 0.5) * 22,
        ((event.clientY - box.top) / box.height - 0.5) * 16,
      );
    }
  }

  function endDrag(event: PointerEvent<HTMLElement>) {
    const start = gesture.current;
    if (start?.id !== event.pointerId) return;
    gesture.current = null;
    motion.current?.move(0, 0);
    if (event.type !== "pointerup") return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy)) step(dx < 0 ? 1 : -1);
  }

  const drag = {
    onPointerDown: startDrag,
    onPointerMove: moveDrag,
    onPointerUp: endDrag,
    onPointerCancel: endDrag,
    onLostPointerCapture: endDrag,
  };

  const bagCount = bag.reduce((total, item) => total + item.quantity, 0);
  const subtotal = bag.reduce((total, item) => total + item.product.price * item.quantity, 0);

  function updateFit(index: number, update: (fit: Fit) => Fit) {
    setFits((items) => items.map((item, itemIndex) => itemIndex === index ? update(item) : item));
  }

  function addToBag(product: Product, { variant, quantity }: Fit) {
    setBag((items) => {
      const existing = items.find((item) => item.product.id === product.id && item.variant === variant);
      return existing
        ? items.map((item) => item === existing ? { ...item, quantity: item.quantity + quantity } : item)
        : [...items, { product, variant, quantity }];
    });
    setNotice(`${product.name} (${quantity} ш.) сагсанд нэмэгдлээ.`);
    dialog.current?.showModal();
  }

  const [menuOpen, setMenuOpen] = useState(false);
  return (
    <>
      <main>
      <KineticType><VideoHero navigation={
        <header className="site-header editorial-header">
          <Link className="wordmark editorial-wordmark" href="/home" onClick={(event) => {
            if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
            event.preventDefault();
            resetHome();
          }} aria-label="HAR MAF нүүр хуудас">
            <Image src="/hero/har-maf.webp" width={58} height={36} unoptimized alt="" />
            <span aria-hidden="true">HAR MAF</span>
          </Link>
          <nav id="hero-menu" aria-label="Үндсэн цэс" className="site-nav editorial-links" data-open={menuOpen} onClick={() => setMenuOpen(false)}>
            <a href="#artists">ГИШҮҮД</a>
            <a href="#works">УРАН БҮТЭЭЛ</a>
            <a href="#drops">MERCH</a>
            <a href="#shows">ТОГЛОЛТ</a>
          </nav>
          <div className="editorial-actions">
            <button type="button" aria-label={`Сагс (${bagCount})`} onClick={() => { setNotice(""); dialog.current?.showModal(); }}>
              <ShoppingBag size={19} aria-hidden="true" />
            </button>
            <button type="button" aria-label="Цэс" aria-controls="hero-menu" aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}>
              <Menu size={22} aria-hidden="true" />
            </button>
          </div>
        </header>
      } /></KineticType>
      <PreviousShow />
      <div className="merch-track">
      <section className="hero" id="top" ref={hero} aria-label="Онцлох бүтээгдэхүүн" style={{
        "--accent": products[0].accent,
      } as CSSProperties}>
        {products.map((product, index) => (
          <div key={product.id} className="atmosphere" data-atmosphere={index} data-initial={index === 0}
            aria-hidden="true" style={{
              "--base": product.base, "--shade": product.shade,
              "--ambient": product.ambient, "--light": product.light,
            } as CSSProperties} />
        ))}
        <h1 className="sr-only">HAR MAF анхны коллекц</h1>

        <div className="info-column">
          {products.map((product, index) => (
            <div className="slide-panel product-info" key={product.id} data-info={index} data-initial={index === 0} inert={selected !== index}>
              <p className="index-label meta" data-reveal><span>{number(index + 1)}</span><i />{product.category}</p>
              <h2 className="product-name" data-reveal>{product.name}</h2>
              <p className="product-description" data-reveal>{product.description}</p>
              <p className="product-price display" data-reveal>{priceOf(product.price)}</p>
            </div>
          ))}
        </div>

        <div className="product-stage" {...drag} onPointerEnter={(event) => {
          stageBounds.current = event.currentTarget.getBoundingClientRect();
        }} onPointerLeave={() => {
          stageBounds.current = null;
          if (!gesture.current) motion.current?.move(0, 0);
        }}>
          <div className="word-mask" aria-hidden="true">
            {products.map((product, index) => (
              <div key={product.id} className="backdrop-word display" data-word={index} data-initial={index === 0}
                style={{ "--type-size": product.typeSize } as CSSProperties}>
                {Array.from(product.backdrop, (letter, i) => <span key={i}>{letter}</span>)}
              </div>
            ))}
          </div>
          {products.map((product, index) => product.details.map((detail) => (
            <div
              className="hero-detail"
              key={product.id + detail.asset}
              aria-hidden="true"
              style={{
                left: detail.x + "%", top: detail.y + "%", width: detail.width + "%",
                zIndex: detail.depth > 1 ? 3 : 1,
              }}
            >
              <div data-piece={index + "-" + detail.asset} data-initial={index === 0}>
                <div data-depth={detail.depth}>
                  <div className="detail-float">
                    <div style={{ transform: "rotate(" + detail.rotation + "deg)", filter: "blur(" + detail.blur + "px)" }}>
                      <DetailImage detail={detail} />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )))}
          <div className="product-frame">
            {products.map((product, index) => (
              <div className="product-art" key={product.id} data-art={index} data-initial={index === 0} aria-hidden={selected !== index}>
                <div className="product-float" style={{ "--art-size": product.size, height: product.height } as CSSProperties}>
                  <div className="parallax" data-depth="1">
                    <ProductImage product={product} hero eager />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="hero-controls">
          <div className="carousel-rail flex items-center justify-center" aria-label="Бүтээгдэхүүн сонгох">
            <button className="arrow-button" aria-label="Өмнөх бүтээгдэхүүн" onClick={() => step(-1)}><ArrowLeft size={17} /></button>
            <div className="thumbs flex">
              {products.map((product, index) => (
                <button key={product.id} data-thumb={index} className="thumb" aria-label={`${product.name} үзэх`} aria-pressed={selected === index} onClick={() => selectIndex(index)}>
                  <ProductImage product={product} eager />
                </button>
              ))}
            </div>
            <button className="arrow-button" aria-label="Дараагийн бүтээгдэхүүн" onClick={() => step(1)}><ArrowRight size={17} /></button>
          </div>
          <div className="rail-caption meta flex items-center justify-center">
            <div className="slide-number" aria-hidden="true">
              {products.map((product, index) => <span key={product.id} data-count={index} data-initial={index === 0}>{number(index + 1)}</span>)}
            </div>
            <div className="progress-track" role="progressbar" aria-label="Бүтээгдэхүүний дараалал" aria-valuemin={1} aria-valuemax={products.length} aria-valuenow={selected + 1}><span className="progress-fill" /></div>
            <span>{number(products.length)}</span>
            <span className="drag-hint" {...drag}>Чирж үзэх</span>
          </div>
        </div>

        <div className="buy-column">
          {products.map((product, index) => {
            const fit = fits[index];
            return (
            <div className="slide-panel purchase" key={product.id} data-buy={index} data-initial={index === 0} inert={selected !== index}>
              <div className="purchase-header" data-reveal>
                <h2 className="display">Сонголтоо хийнэ үү</h2>
                <span className="meta">{product.finish}</span>
              </div>
              <fieldset className="variant-field" data-reveal>
                <legend className="meta">{product.variantLabel}</legend>
                <div className="variants flex">
                  {product.variants.map((option) => (
                    <button className="variant" key={option} aria-pressed={fit.variant === option} onClick={() => updateFit(index, (value) => ({ ...value, variant: option }))}>
                      {option}
                    </button>
                  ))}
                </div>
              </fieldset>
              <div className="quantity-row flex items-center justify-between" data-reveal>
                <span className="meta">Тоо ширхэг</span>
                <div className="stepper flex items-center" role="group" aria-label="Тоо ширхэг">
                  <button aria-label="Тоо ширхгийг хасах" disabled={fit.quantity === 1} onClick={() => updateFit(index, (value) => ({ ...value, quantity: Math.max(1, value.quantity - 1) }))}><Minus size={14} /></button>
                  <output aria-label="Тоо ширхэг">{fit.quantity}</output>
                  <button aria-label="Тоо ширхгийг нэмэх" disabled={fit.quantity === 99} onClick={() => updateFit(index, (value) => ({ ...value, quantity: Math.min(99, value.quantity + 1) }))}><Plus size={14} /></button>
                </div>
              </div>
              <button className="add-button flex items-center justify-between" data-reveal onClick={() => addToBag(product, fit)}>
                <span>Сагсанд нэмэх</span> <span>{priceOf(product.price * fit.quantity)}</span>
              </button>
            </div>
            );
          })}
        </div>
        <a className="hero-jump meta" href="#drops">Шинэ коллекц <ArrowDown size={13} /></a>
      </section>
      </div>

        <section className="drops section-padding" id="drops" aria-labelledby="drops-title">
          <div className="section-heading flex items-end justify-between">
            <h2 className="display" id="drops-title">Шинэ коллекц</h2>
            <span className="meta">Анхны коллекц / {products.length} загвар</span>
          </div>
          <div className="drop-grid">
            {products.map((product, index) => (
              <a key={product.id} className="drop-product" href="#top" onClick={() => selectIndex(index)}>
                <div className="drop-image">
                  <span className="drop-category meta">{product.category}</span>
                  <ProductImage product={product} />
                  <span className="drop-arrow"><ArrowUpRight size={18} /></span>
                </div>
                <div className="drop-caption flex items-baseline justify-between">
                  <h3 className="display">{product.name}</h3>
                  <span>{priceOf(product.price)}</span>
                </div>
              </a>
            ))}
          </div>
        </section>
        <section className="brand section-padding" id="about" aria-labelledby="about-title">
          <h2 className="display" id="about-title">HAR MAF<br />эмблем</h2>
          <p>Манай анхны коллекцын сүлжмэл малгай, сул загварын худи, мөнгөлөг бөгжийг өнцөгт M эмблем нэгтгэдэг.</p>
        </section>
      </main>

      <footer className="site-footer section-padding">
        <div className="footer-row flex items-center justify-between">
          <span className="meta">© HAR MAF</span>
          <a href="#top" className="meta flex items-center">Дээш буцах <ArrowUp size={14} /></a>
        </div>
        <div className="footer-wordmark display" aria-hidden="true">HAR MAF</div>
      </footer>

      <dialog className="bag-dialog" ref={dialog} aria-labelledby="bag-title">
        <div className="bag-head flex items-center justify-between">
          <h2 className="display" id="bag-title">Таны сагс</h2>
          <form method="dialog"><button className="arrow-button" aria-label="Сагсыг хаах"><X size={18} /></button></form>
        </div>
        <p className="bag-notice" role="status">{notice}</p>
        {bag.length === 0 ? <p>Таны сагс хоосон байна.</p> : (
          <>
            <ul className="bag-items">
              {bag.map((item) => (
                <li key={`${item.product.id}-${item.variant}`}>
                  <div><strong>{item.product.name}</strong><span>{item.variant} × {item.quantity}</span></div>
                  <div><strong>{priceOf(item.product.price * item.quantity)}</strong>
                    <button aria-label={`${item.product.name}, ${item.variant} сонголтыг устгах`} onClick={() => {
                      setBag((items) => items.filter((entry) => entry !== item));
                      setNotice(`${item.product.name} сагснаас хасагдлаа.`);
                    }}>Устгах</button>
                  </div>
                </li>
              ))}
            </ul>
            <p className="bag-total flex justify-between"><span>Дэд дүн</span><span>{priceOf(subtotal)}</span></p>
            <p className="bag-total flex justify-between"><span>Нийт дүн</span><strong>{priceOf(subtotal)}</strong></p>
          </>
        )}
      </dialog>
    </>
  );
}
