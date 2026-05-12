--
-- PostgreSQL database dump
--

\restrict OV5Abqbm034u0PQZ6AfNGxIdZRsJoq4oBx64ag25uP4DRt2i0HKJRdeHOrWaI2s

-- Dumped from database version 15.15 (Homebrew)
-- Dumped by pg_dump version 16.13 (Homebrew)

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Name: update_updated_at(); Type: FUNCTION; Schema: public; Owner: emrahustundag
--

CREATE FUNCTION public.update_updated_at() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;


ALTER FUNCTION public.update_updated_at() OWNER TO emrahustundag;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: activity_log; Type: TABLE; Schema: public; Owner: emrahustundag
--

CREATE TABLE public.activity_log (
    id integer NOT NULL,
    user_id integer,
    action character varying(50) NOT NULL,
    entity_type character varying(50),
    entity_id integer,
    details text,
    created_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.activity_log OWNER TO emrahustundag;

--
-- Name: activity_log_id_seq; Type: SEQUENCE; Schema: public; Owner: emrahustundag
--

CREATE SEQUENCE public.activity_log_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.activity_log_id_seq OWNER TO emrahustundag;

--
-- Name: activity_log_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: emrahustundag
--

ALTER SEQUENCE public.activity_log_id_seq OWNED BY public.activity_log.id;


--
-- Name: categories; Type: TABLE; Schema: public; Owner: emrahustundag
--

CREATE TABLE public.categories (
    id integer NOT NULL,
    name character varying(100) NOT NULL,
    description text,
    created_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.categories OWNER TO emrahustundag;

--
-- Name: categories_id_seq; Type: SEQUENCE; Schema: public; Owner: emrahustundag
--

CREATE SEQUENCE public.categories_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.categories_id_seq OWNER TO emrahustundag;

--
-- Name: categories_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: emrahustundag
--

ALTER SEQUENCE public.categories_id_seq OWNED BY public.categories.id;


--
-- Name: customers; Type: TABLE; Schema: public; Owner: emrahustundag
--

CREATE TABLE public.customers (
    id integer NOT NULL,
    name character varying(200) NOT NULL,
    contact_name character varying(150),
    email character varying(150),
    phone character varying(50),
    address text,
    tax_id character varying(50),
    notes text,
    created_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.customers OWNER TO emrahustundag;

--
-- Name: customers_id_seq; Type: SEQUENCE; Schema: public; Owner: emrahustundag
--

CREATE SEQUENCE public.customers_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.customers_id_seq OWNER TO emrahustundag;

--
-- Name: customers_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: emrahustundag
--

ALTER SEQUENCE public.customers_id_seq OWNED BY public.customers.id;


--
-- Name: products; Type: TABLE; Schema: public; Owner: emrahustundag
--

CREATE TABLE public.products (
    id integer NOT NULL,
    name character varying(200) NOT NULL,
    sku character varying(100),
    barcode character varying(100),
    category_id integer,
    supplier_id integer,
    quantity integer DEFAULT 0 NOT NULL,
    min_quantity integer DEFAULT 5 NOT NULL,
    cost_price numeric(10,2) DEFAULT 0 NOT NULL,
    unit_price numeric(10,2) DEFAULT 0 NOT NULL,
    unit character varying(50) DEFAULT 'pcs'::character varying,
    description text,
    active boolean DEFAULT true,
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.products OWNER TO emrahustundag;

--
-- Name: products_id_seq; Type: SEQUENCE; Schema: public; Owner: emrahustundag
--

CREATE SEQUENCE public.products_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.products_id_seq OWNER TO emrahustundag;

--
-- Name: products_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: emrahustundag
--

ALTER SEQUENCE public.products_id_seq OWNED BY public.products.id;


--
-- Name: purchase_items; Type: TABLE; Schema: public; Owner: emrahustundag
--

CREATE TABLE public.purchase_items (
    id integer NOT NULL,
    purchase_id integer NOT NULL,
    product_id integer NOT NULL,
    quantity integer NOT NULL,
    unit_cost numeric(10,2) NOT NULL,
    total numeric(12,2) NOT NULL
);


ALTER TABLE public.purchase_items OWNER TO emrahustundag;

--
-- Name: purchase_items_id_seq; Type: SEQUENCE; Schema: public; Owner: emrahustundag
--

CREATE SEQUENCE public.purchase_items_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.purchase_items_id_seq OWNER TO emrahustundag;

--
-- Name: purchase_items_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: emrahustundag
--

ALTER SEQUENCE public.purchase_items_id_seq OWNED BY public.purchase_items.id;


--
-- Name: purchases; Type: TABLE; Schema: public; Owner: emrahustundag
--

CREATE TABLE public.purchases (
    id integer NOT NULL,
    reference_number character varying(50) NOT NULL,
    supplier_id integer,
    subtotal numeric(12,2) DEFAULT 0 NOT NULL,
    tax numeric(12,2) DEFAULT 0 NOT NULL,
    total numeric(12,2) DEFAULT 0 NOT NULL,
    status character varying(20) DEFAULT 'received'::character varying NOT NULL,
    notes text,
    user_id integer,
    created_at timestamp without time zone DEFAULT now(),
    CONSTRAINT purchases_status_check CHECK (((status)::text = ANY ((ARRAY['pending'::character varying, 'received'::character varying, 'cancelled'::character varying])::text[])))
);


ALTER TABLE public.purchases OWNER TO emrahustundag;

--
-- Name: purchases_id_seq; Type: SEQUENCE; Schema: public; Owner: emrahustundag
--

CREATE SEQUENCE public.purchases_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.purchases_id_seq OWNER TO emrahustundag;

--
-- Name: purchases_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: emrahustundag
--

ALTER SEQUENCE public.purchases_id_seq OWNED BY public.purchases.id;


--
-- Name: sale_items; Type: TABLE; Schema: public; Owner: emrahustundag
--

CREATE TABLE public.sale_items (
    id integer NOT NULL,
    sale_id integer NOT NULL,
    product_id integer NOT NULL,
    quantity integer NOT NULL,
    unit_price numeric(10,2) NOT NULL,
    total numeric(12,2) NOT NULL
);


ALTER TABLE public.sale_items OWNER TO emrahustundag;

--
-- Name: sale_items_id_seq; Type: SEQUENCE; Schema: public; Owner: emrahustundag
--

CREATE SEQUENCE public.sale_items_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.sale_items_id_seq OWNER TO emrahustundag;

--
-- Name: sale_items_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: emrahustundag
--

ALTER SEQUENCE public.sale_items_id_seq OWNED BY public.sale_items.id;


--
-- Name: sales; Type: TABLE; Schema: public; Owner: emrahustundag
--

CREATE TABLE public.sales (
    id integer NOT NULL,
    invoice_number character varying(50) NOT NULL,
    customer_id integer,
    subtotal numeric(12,2) DEFAULT 0 NOT NULL,
    tax numeric(12,2) DEFAULT 0 NOT NULL,
    discount numeric(12,2) DEFAULT 0 NOT NULL,
    total numeric(12,2) DEFAULT 0 NOT NULL,
    status character varying(20) DEFAULT 'completed'::character varying NOT NULL,
    notes text,
    user_id integer,
    created_at timestamp without time zone DEFAULT now(),
    CONSTRAINT sales_status_check CHECK (((status)::text = ANY ((ARRAY['pending'::character varying, 'completed'::character varying, 'cancelled'::character varying])::text[])))
);


ALTER TABLE public.sales OWNER TO emrahustundag;

--
-- Name: sales_id_seq; Type: SEQUENCE; Schema: public; Owner: emrahustundag
--

CREATE SEQUENCE public.sales_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.sales_id_seq OWNER TO emrahustundag;

--
-- Name: sales_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: emrahustundag
--

ALTER SEQUENCE public.sales_id_seq OWNED BY public.sales.id;


--
-- Name: stock_movements; Type: TABLE; Schema: public; Owner: emrahustundag
--

CREATE TABLE public.stock_movements (
    id integer NOT NULL,
    product_id integer NOT NULL,
    type character varying(20) NOT NULL,
    quantity integer NOT NULL,
    reference_type character varying(20),
    reference_id integer,
    note text,
    user_id integer,
    created_at timestamp without time zone DEFAULT now(),
    CONSTRAINT stock_movements_type_check CHECK (((type)::text = ANY ((ARRAY['in'::character varying, 'out'::character varying, 'adjustment'::character varying])::text[])))
);


ALTER TABLE public.stock_movements OWNER TO emrahustundag;

--
-- Name: stock_movements_id_seq; Type: SEQUENCE; Schema: public; Owner: emrahustundag
--

CREATE SEQUENCE public.stock_movements_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.stock_movements_id_seq OWNER TO emrahustundag;

--
-- Name: stock_movements_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: emrahustundag
--

ALTER SEQUENCE public.stock_movements_id_seq OWNED BY public.stock_movements.id;


--
-- Name: suppliers; Type: TABLE; Schema: public; Owner: emrahustundag
--

CREATE TABLE public.suppliers (
    id integer NOT NULL,
    name character varying(200) NOT NULL,
    contact_name character varying(150),
    email character varying(150),
    phone character varying(50),
    address text,
    tax_id character varying(50),
    notes text,
    created_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.suppliers OWNER TO emrahustundag;

--
-- Name: suppliers_id_seq; Type: SEQUENCE; Schema: public; Owner: emrahustundag
--

CREATE SEQUENCE public.suppliers_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.suppliers_id_seq OWNER TO emrahustundag;

--
-- Name: suppliers_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: emrahustundag
--

ALTER SEQUENCE public.suppliers_id_seq OWNED BY public.suppliers.id;


--
-- Name: users; Type: TABLE; Schema: public; Owner: emrahustundag
--

CREATE TABLE public.users (
    id integer NOT NULL,
    email character varying(150) NOT NULL,
    password_hash character varying(255) NOT NULL,
    name character varying(150) NOT NULL,
    role character varying(20) DEFAULT 'staff'::character varying NOT NULL,
    active boolean DEFAULT true,
    created_at timestamp without time zone DEFAULT now(),
    CONSTRAINT users_role_check CHECK (((role)::text = ANY ((ARRAY['admin'::character varying, 'manager'::character varying, 'staff'::character varying])::text[])))
);


ALTER TABLE public.users OWNER TO emrahustundag;

--
-- Name: users_id_seq; Type: SEQUENCE; Schema: public; Owner: emrahustundag
--

CREATE SEQUENCE public.users_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.users_id_seq OWNER TO emrahustundag;

--
-- Name: users_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: emrahustundag
--

ALTER SEQUENCE public.users_id_seq OWNED BY public.users.id;


--
-- Name: activity_log id; Type: DEFAULT; Schema: public; Owner: emrahustundag
--

ALTER TABLE ONLY public.activity_log ALTER COLUMN id SET DEFAULT nextval('public.activity_log_id_seq'::regclass);


--
-- Name: categories id; Type: DEFAULT; Schema: public; Owner: emrahustundag
--

ALTER TABLE ONLY public.categories ALTER COLUMN id SET DEFAULT nextval('public.categories_id_seq'::regclass);


--
-- Name: customers id; Type: DEFAULT; Schema: public; Owner: emrahustundag
--

ALTER TABLE ONLY public.customers ALTER COLUMN id SET DEFAULT nextval('public.customers_id_seq'::regclass);


--
-- Name: products id; Type: DEFAULT; Schema: public; Owner: emrahustundag
--

ALTER TABLE ONLY public.products ALTER COLUMN id SET DEFAULT nextval('public.products_id_seq'::regclass);


--
-- Name: purchase_items id; Type: DEFAULT; Schema: public; Owner: emrahustundag
--

ALTER TABLE ONLY public.purchase_items ALTER COLUMN id SET DEFAULT nextval('public.purchase_items_id_seq'::regclass);


--
-- Name: purchases id; Type: DEFAULT; Schema: public; Owner: emrahustundag
--

ALTER TABLE ONLY public.purchases ALTER COLUMN id SET DEFAULT nextval('public.purchases_id_seq'::regclass);


--
-- Name: sale_items id; Type: DEFAULT; Schema: public; Owner: emrahustundag
--

ALTER TABLE ONLY public.sale_items ALTER COLUMN id SET DEFAULT nextval('public.sale_items_id_seq'::regclass);


--
-- Name: sales id; Type: DEFAULT; Schema: public; Owner: emrahustundag
--

ALTER TABLE ONLY public.sales ALTER COLUMN id SET DEFAULT nextval('public.sales_id_seq'::regclass);


--
-- Name: stock_movements id; Type: DEFAULT; Schema: public; Owner: emrahustundag
--

ALTER TABLE ONLY public.stock_movements ALTER COLUMN id SET DEFAULT nextval('public.stock_movements_id_seq'::regclass);


--
-- Name: suppliers id; Type: DEFAULT; Schema: public; Owner: emrahustundag
--

ALTER TABLE ONLY public.suppliers ALTER COLUMN id SET DEFAULT nextval('public.suppliers_id_seq'::regclass);


--
-- Name: users id; Type: DEFAULT; Schema: public; Owner: emrahustundag
--

ALTER TABLE ONLY public.users ALTER COLUMN id SET DEFAULT nextval('public.users_id_seq'::regclass);


--
-- Data for Name: activity_log; Type: TABLE DATA; Schema: public; Owner: emrahustundag
--

COPY public.activity_log (id, user_id, action, entity_type, entity_id, details, created_at) FROM stdin;
1	1	create	purchase	1	Created purchase PO-1778158062720 — total $1129.14 (1 item(s))	2026-05-07 15:47:42.742833
2	1	create	category	6	Created category "deneme1 "	2026-05-12 12:47:58.449272
3	1	create	product	14	Created product "deneme12" (SKU: 123456789012) with 123 units	2026-05-12 12:48:53.317206
4	1	delete	product	14	Deleted product "deneme12" (SKU: 123456789012)	2026-05-12 12:49:22.357012
5	1	delete	category	6	Deleted category "deneme1 "	2026-05-12 12:49:38.437632
6	1	create	sale	2	Created sale INV-1778583164448 — total $129.57 (1 item(s))	2026-05-12 13:52:44.486726
7	1	create	category	7	Created category "cars"	2026-05-12 15:07:03.061962
8	1	create	product	15	Created product "BMW 320i" (SKU: CAR-12-BMW320) with 12 units	2026-05-12 15:09:07.290715
9	1	create	sale	3	Created sale INV-1778587812985 — total $59950.00 (1 item(s))	2026-05-12 15:10:13.001415
\.


--
-- Data for Name: categories; Type: TABLE DATA; Schema: public; Owner: emrahustundag
--

COPY public.categories (id, name, description, created_at) FROM stdin;
1	Electronics	Electronic devices and accessories	2026-05-07 15:00:34.895857
2	Office Supplies	Stationery and office equipment	2026-05-07 15:00:34.895857
3	Furniture	Office and home furniture	2026-05-07 15:00:34.895857
4	Computer Hardware	Computers, peripherals, components	2026-05-07 15:00:34.895857
5	Networking	Network devices and cables	2026-05-07 15:00:34.895857
7	cars	cars	2026-05-12 15:07:03.05724
\.


--
-- Data for Name: customers; Type: TABLE DATA; Schema: public; Owner: emrahustundag
--

COPY public.customers (id, name, contact_name, email, phone, address, tax_id, notes, created_at) FROM stdin;
1	Acme Corporation	John Smith	purchasing@acme.com	+1-415-555-0210	100 Bay St, San Francisco, CA	CX-2210011	\N	2026-05-07 15:00:34.897319
2	Innovate Solutions Inc.	Linda Park	accounts@innovate.com	+1-212-555-0233	900 Park Ave, New York, NY	CX-2210012	\N	2026-05-07 15:00:34.897319
3	Pioneer Tech Group	Robert Hayes	finance@pioneertech.com	+1-650-555-0244	50 University Ave, Palo Alto, CA	CX-2210013	\N	2026-05-07 15:00:34.897319
4	Beacon Retail LLC	Jessica Tan	orders@beaconretail.com	+1-312-555-0255	200 Michigan Ave, Chicago, IL	CX-2210014	\N	2026-05-07 15:00:34.897319
\.


--
-- Data for Name: products; Type: TABLE DATA; Schema: public; Owner: emrahustundag
--

COPY public.products (id, name, sku, barcode, category_id, supplier_id, quantity, min_quantity, cost_price, unit_price, unit, description, active, created_at, updated_at) FROM stdin;
1	Dell Latitude 5540 Laptop	DLL-LAT-5540	8801234567890	4	1	24	5	980.00	1299.99	pcs	15.6" FHD, Intel i7, 16GB RAM, 512GB SSD	t	2026-05-07 15:00:34.897544	2026-05-07 15:00:34.897544
2	Logitech MX Master 3S Mouse	LOG-MX3S-BLK	8801234567891	1	1	87	20	65.00	99.99	pcs	Wireless ergonomic mouse	t	2026-05-07 15:00:34.897544	2026-05-07 15:00:34.897544
3	Herman Miller Aeron Chair	HM-AERON-B	8801234567892	3	3	6	3	950.00	1395.00	pcs	Ergonomic office chair, size B	t	2026-05-07 15:00:34.897544	2026-05-07 15:00:34.897544
4	Cisco Catalyst 9200 Switch	CSC-CAT-9200	8801234567893	5	4	12	4	2400.00	3199.00	pcs	24-port Gigabit managed switch	t	2026-05-07 15:00:34.897544	2026-05-07 15:00:34.897544
5	A4 Copy Paper 80gsm (500 sheets)	PAP-A4-80	8801234567894	2	2	240	50	4.20	6.99	pack	Premium white copy paper	t	2026-05-07 15:00:34.897544	2026-05-07 15:00:34.897544
7	Standing Desk 60x30	DSK-STAND-60	8801234567896	3	3	9	3	380.00	549.00	pcs	Electric height-adjustable desk	t	2026-05-07 15:00:34.897544	2026-05-07 15:00:34.897544
11	Mechanical Keyboard RGB	KBD-MECH-RGB	8801234567900	1	1	2	10	75.00	129.00	pcs	Hot-swappable mechanical keyboard	t	2026-05-07 15:00:34.897544	2026-05-07 15:00:34.897544
12	Sony WH-1000XM5 Wireless Headphones	SNY-WH1000XM5-BLK	4548736134034	1	1	35	8	245.00	399.99	pcs	Industry-leading noise canceling wireless headphones, 30-hour battery life, multipoint connection, premium sound quality with LDAC support	t	2026-05-07 15:19:31.431939	2026-05-07 15:20:28.6072
13	Steelcase Series 1 Office Chair	STC-S1-CHR-BLK	7392874501289	3	3	15	4	320.00	499.00	pcs	Ergonomic task chair with adjustable lumbar support, 4D armrests, breathable mesh back, and weight-activated tilt mechanism	t	2026-05-07 15:27:00.593665	2026-05-07 15:27:00.593665
9	Cat6 Ethernet Cable 10ft	NET-CAT6-10	8801234567898	5	4	144	30	3.50	8.99	pcs	Shielded gigabit ethernet cable	t	2026-05-07 15:00:34.897544	2026-05-07 15:38:47.344066
10	Stapler Heavy Duty	OFF-STP-HD	8801234567899	2	2	165	10	8.50	14.99	pcs	Up to 100 sheets capacity	t	2026-05-07 15:00:34.897544	2026-05-07 15:47:42.72032
8	USB-C Hub 7-in-1	USB-HUB-7	8801234567897	1	1	0	15	22.00	39.99	pcs	Multi-port USB-C adapter	t	2026-05-07 15:00:34.897544	2026-05-12 13:52:44.444434
15	BMW 320i	CAR-12-BMW320	123412312	7	2	11	2	65000.00	60000.00	cars		t	2026-05-12 15:09:07.286135	2026-05-12 15:10:12.982093
\.


--
-- Data for Name: purchase_items; Type: TABLE DATA; Schema: public; Owner: emrahustundag
--

COPY public.purchase_items (id, purchase_id, product_id, quantity, unit_cost, total) FROM stdin;
1	1	10	123	8.50	1045.50
\.


--
-- Data for Name: purchases; Type: TABLE DATA; Schema: public; Owner: emrahustundag
--

COPY public.purchases (id, reference_number, supplier_id, subtotal, tax, total, status, notes, user_id, created_at) FROM stdin;
1	PO-1778158062720	3	1045.50	83.64	1129.14	received	deneme1	1	2026-05-07 15:47:42.72032
\.


--
-- Data for Name: sale_items; Type: TABLE DATA; Schema: public; Owner: emrahustundag
--

COPY public.sale_items (id, sale_id, product_id, quantity, unit_price, total) FROM stdin;
1	1	9	12	8.99	107.88
2	2	8	3	39.99	119.97
3	3	15	1	55000.00	55000.00
\.


--
-- Data for Name: sales; Type: TABLE DATA; Schema: public; Owner: emrahustundag
--

COPY public.sales (id, invoice_number, customer_id, subtotal, tax, discount, total, status, notes, user_id, created_at) FROM stdin;
1	INV-1778157527346	\N	107.88	8.63	0.00	116.51	completed		1	2026-05-07 15:38:47.344066
2	INV-1778583164448	\N	119.97	9.60	0.00	129.57	completed		1	2026-05-12 13:52:44.444434
3	INV-1778587812985	\N	55000.00	4950.00	0.00	59950.00	completed		1	2026-05-12 15:10:12.982093
\.


--
-- Data for Name: stock_movements; Type: TABLE DATA; Schema: public; Owner: emrahustundag
--

COPY public.stock_movements (id, product_id, type, quantity, reference_type, reference_id, note, user_id, created_at) FROM stdin;
1	9	out	12	sale	1	Sale INV-1778157527346	1	2026-05-07 15:38:47.344066
2	10	in	123	purchase	1	Purchase PO-1778158062720	1	2026-05-07 15:47:42.72032
3	8	out	3	sale	2	Sale INV-1778583164448	1	2026-05-12 13:52:44.444434
4	15	out	1	sale	3	Sale INV-1778587812985	1	2026-05-12 15:10:12.982093
\.


--
-- Data for Name: suppliers; Type: TABLE DATA; Schema: public; Owner: emrahustundag
--

COPY public.suppliers (id, name, contact_name, email, phone, address, tax_id, notes, created_at) FROM stdin;
1	TechWorld Distribution	Michael Chen	sales@techworld.com	+1-415-555-0142	1200 Market St, San Francisco, CA	TX-9912345	\N	2026-05-07 15:00:34.896586
2	Global Office Supply Co.	Sarah Johnson	orders@globaloffice.com	+1-212-555-0188	450 5th Ave, New York, NY	TX-8847291	\N	2026-05-07 15:00:34.896586
3	NorthStar Furniture Ltd.	David Williams	info@northstarfurn.com	+1-312-555-0167	88 Wacker Dr, Chicago, IL	TX-7755123	\N	2026-05-07 15:00:34.896586
4	PrimeNet Components	Emily Rodriguez	support@primenet.io	+1-650-555-0199	300 Embarcadero, Palo Alto, CA	TX-6612987	\N	2026-05-07 15:00:34.896586
\.


--
-- Data for Name: users; Type: TABLE DATA; Schema: public; Owner: emrahustundag
--

COPY public.users (id, email, password_hash, name, role, active, created_at) FROM stdin;
1	admin@stockflow.com	$2b$10$x/bkEQ9LF7OzQfJTlunz1OlCIs.saJ.xN3UGxXPQnnIiV5BhkM4YC	Admin User	admin	t	2026-05-07 15:00:43.275216
\.


--
-- Name: activity_log_id_seq; Type: SEQUENCE SET; Schema: public; Owner: emrahustundag
--

SELECT pg_catalog.setval('public.activity_log_id_seq', 9, true);


--
-- Name: categories_id_seq; Type: SEQUENCE SET; Schema: public; Owner: emrahustundag
--

SELECT pg_catalog.setval('public.categories_id_seq', 7, true);


--
-- Name: customers_id_seq; Type: SEQUENCE SET; Schema: public; Owner: emrahustundag
--

SELECT pg_catalog.setval('public.customers_id_seq', 4, true);


--
-- Name: products_id_seq; Type: SEQUENCE SET; Schema: public; Owner: emrahustundag
--

SELECT pg_catalog.setval('public.products_id_seq', 15, true);


--
-- Name: purchase_items_id_seq; Type: SEQUENCE SET; Schema: public; Owner: emrahustundag
--

SELECT pg_catalog.setval('public.purchase_items_id_seq', 1, true);


--
-- Name: purchases_id_seq; Type: SEQUENCE SET; Schema: public; Owner: emrahustundag
--

SELECT pg_catalog.setval('public.purchases_id_seq', 1, true);


--
-- Name: sale_items_id_seq; Type: SEQUENCE SET; Schema: public; Owner: emrahustundag
--

SELECT pg_catalog.setval('public.sale_items_id_seq', 3, true);


--
-- Name: sales_id_seq; Type: SEQUENCE SET; Schema: public; Owner: emrahustundag
--

SELECT pg_catalog.setval('public.sales_id_seq', 3, true);


--
-- Name: stock_movements_id_seq; Type: SEQUENCE SET; Schema: public; Owner: emrahustundag
--

SELECT pg_catalog.setval('public.stock_movements_id_seq', 4, true);


--
-- Name: suppliers_id_seq; Type: SEQUENCE SET; Schema: public; Owner: emrahustundag
--

SELECT pg_catalog.setval('public.suppliers_id_seq', 4, true);


--
-- Name: users_id_seq; Type: SEQUENCE SET; Schema: public; Owner: emrahustundag
--

SELECT pg_catalog.setval('public.users_id_seq', 1, true);


--
-- Name: activity_log activity_log_pkey; Type: CONSTRAINT; Schema: public; Owner: emrahustundag
--

ALTER TABLE ONLY public.activity_log
    ADD CONSTRAINT activity_log_pkey PRIMARY KEY (id);


--
-- Name: categories categories_name_key; Type: CONSTRAINT; Schema: public; Owner: emrahustundag
--

ALTER TABLE ONLY public.categories
    ADD CONSTRAINT categories_name_key UNIQUE (name);


--
-- Name: categories categories_pkey; Type: CONSTRAINT; Schema: public; Owner: emrahustundag
--

ALTER TABLE ONLY public.categories
    ADD CONSTRAINT categories_pkey PRIMARY KEY (id);


--
-- Name: customers customers_pkey; Type: CONSTRAINT; Schema: public; Owner: emrahustundag
--

ALTER TABLE ONLY public.customers
    ADD CONSTRAINT customers_pkey PRIMARY KEY (id);


--
-- Name: products products_pkey; Type: CONSTRAINT; Schema: public; Owner: emrahustundag
--

ALTER TABLE ONLY public.products
    ADD CONSTRAINT products_pkey PRIMARY KEY (id);


--
-- Name: products products_sku_key; Type: CONSTRAINT; Schema: public; Owner: emrahustundag
--

ALTER TABLE ONLY public.products
    ADD CONSTRAINT products_sku_key UNIQUE (sku);


--
-- Name: purchase_items purchase_items_pkey; Type: CONSTRAINT; Schema: public; Owner: emrahustundag
--

ALTER TABLE ONLY public.purchase_items
    ADD CONSTRAINT purchase_items_pkey PRIMARY KEY (id);


--
-- Name: purchases purchases_pkey; Type: CONSTRAINT; Schema: public; Owner: emrahustundag
--

ALTER TABLE ONLY public.purchases
    ADD CONSTRAINT purchases_pkey PRIMARY KEY (id);


--
-- Name: purchases purchases_reference_number_key; Type: CONSTRAINT; Schema: public; Owner: emrahustundag
--

ALTER TABLE ONLY public.purchases
    ADD CONSTRAINT purchases_reference_number_key UNIQUE (reference_number);


--
-- Name: sale_items sale_items_pkey; Type: CONSTRAINT; Schema: public; Owner: emrahustundag
--

ALTER TABLE ONLY public.sale_items
    ADD CONSTRAINT sale_items_pkey PRIMARY KEY (id);


--
-- Name: sales sales_invoice_number_key; Type: CONSTRAINT; Schema: public; Owner: emrahustundag
--

ALTER TABLE ONLY public.sales
    ADD CONSTRAINT sales_invoice_number_key UNIQUE (invoice_number);


--
-- Name: sales sales_pkey; Type: CONSTRAINT; Schema: public; Owner: emrahustundag
--

ALTER TABLE ONLY public.sales
    ADD CONSTRAINT sales_pkey PRIMARY KEY (id);


--
-- Name: stock_movements stock_movements_pkey; Type: CONSTRAINT; Schema: public; Owner: emrahustundag
--

ALTER TABLE ONLY public.stock_movements
    ADD CONSTRAINT stock_movements_pkey PRIMARY KEY (id);


--
-- Name: suppliers suppliers_pkey; Type: CONSTRAINT; Schema: public; Owner: emrahustundag
--

ALTER TABLE ONLY public.suppliers
    ADD CONSTRAINT suppliers_pkey PRIMARY KEY (id);


--
-- Name: users users_email_key; Type: CONSTRAINT; Schema: public; Owner: emrahustundag
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_key UNIQUE (email);


--
-- Name: users users_pkey; Type: CONSTRAINT; Schema: public; Owner: emrahustundag
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (id);


--
-- Name: idx_movements_created; Type: INDEX; Schema: public; Owner: emrahustundag
--

CREATE INDEX idx_movements_created ON public.stock_movements USING btree (created_at DESC);


--
-- Name: idx_movements_product; Type: INDEX; Schema: public; Owner: emrahustundag
--

CREATE INDEX idx_movements_product ON public.stock_movements USING btree (product_id);


--
-- Name: idx_products_category; Type: INDEX; Schema: public; Owner: emrahustundag
--

CREATE INDEX idx_products_category ON public.products USING btree (category_id);


--
-- Name: idx_products_sku; Type: INDEX; Schema: public; Owner: emrahustundag
--

CREATE INDEX idx_products_sku ON public.products USING btree (sku);


--
-- Name: idx_purchases_supplier; Type: INDEX; Schema: public; Owner: emrahustundag
--

CREATE INDEX idx_purchases_supplier ON public.purchases USING btree (supplier_id);


--
-- Name: idx_sales_created; Type: INDEX; Schema: public; Owner: emrahustundag
--

CREATE INDEX idx_sales_created ON public.sales USING btree (created_at DESC);


--
-- Name: idx_sales_customer; Type: INDEX; Schema: public; Owner: emrahustundag
--

CREATE INDEX idx_sales_customer ON public.sales USING btree (customer_id);


--
-- Name: products set_updated_at; Type: TRIGGER; Schema: public; Owner: emrahustundag
--

CREATE TRIGGER set_updated_at BEFORE UPDATE ON public.products FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();


--
-- Name: activity_log activity_log_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: emrahustundag
--

ALTER TABLE ONLY public.activity_log
    ADD CONSTRAINT activity_log_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- Name: products products_category_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: emrahustundag
--

ALTER TABLE ONLY public.products
    ADD CONSTRAINT products_category_id_fkey FOREIGN KEY (category_id) REFERENCES public.categories(id) ON DELETE SET NULL;


--
-- Name: products products_supplier_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: emrahustundag
--

ALTER TABLE ONLY public.products
    ADD CONSTRAINT products_supplier_id_fkey FOREIGN KEY (supplier_id) REFERENCES public.suppliers(id) ON DELETE SET NULL;


--
-- Name: purchase_items purchase_items_product_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: emrahustundag
--

ALTER TABLE ONLY public.purchase_items
    ADD CONSTRAINT purchase_items_product_id_fkey FOREIGN KEY (product_id) REFERENCES public.products(id);


--
-- Name: purchase_items purchase_items_purchase_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: emrahustundag
--

ALTER TABLE ONLY public.purchase_items
    ADD CONSTRAINT purchase_items_purchase_id_fkey FOREIGN KEY (purchase_id) REFERENCES public.purchases(id) ON DELETE CASCADE;


--
-- Name: purchases purchases_supplier_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: emrahustundag
--

ALTER TABLE ONLY public.purchases
    ADD CONSTRAINT purchases_supplier_id_fkey FOREIGN KEY (supplier_id) REFERENCES public.suppliers(id) ON DELETE SET NULL;


--
-- Name: purchases purchases_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: emrahustundag
--

ALTER TABLE ONLY public.purchases
    ADD CONSTRAINT purchases_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- Name: sale_items sale_items_product_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: emrahustundag
--

ALTER TABLE ONLY public.sale_items
    ADD CONSTRAINT sale_items_product_id_fkey FOREIGN KEY (product_id) REFERENCES public.products(id);


--
-- Name: sale_items sale_items_sale_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: emrahustundag
--

ALTER TABLE ONLY public.sale_items
    ADD CONSTRAINT sale_items_sale_id_fkey FOREIGN KEY (sale_id) REFERENCES public.sales(id) ON DELETE CASCADE;


--
-- Name: sales sales_customer_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: emrahustundag
--

ALTER TABLE ONLY public.sales
    ADD CONSTRAINT sales_customer_id_fkey FOREIGN KEY (customer_id) REFERENCES public.customers(id) ON DELETE SET NULL;


--
-- Name: sales sales_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: emrahustundag
--

ALTER TABLE ONLY public.sales
    ADD CONSTRAINT sales_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- Name: stock_movements stock_movements_product_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: emrahustundag
--

ALTER TABLE ONLY public.stock_movements
    ADD CONSTRAINT stock_movements_product_id_fkey FOREIGN KEY (product_id) REFERENCES public.products(id) ON DELETE CASCADE;


--
-- Name: stock_movements stock_movements_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: emrahustundag
--

ALTER TABLE ONLY public.stock_movements
    ADD CONSTRAINT stock_movements_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- PostgreSQL database dump complete
--

\unrestrict OV5Abqbm034u0PQZ6AfNGxIdZRsJoq4oBx64ag25uP4DRt2i0HKJRdeHOrWaI2s

