--
-- PostgreSQL database dump
--

\restrict UaIbhurY50S06FdCsq5WFseQdpYeNAdqUhygYmhvORbLyXq6YjHdeHJNUnHHJ1C

-- Dumped from database version 18.6
-- Dumped by pg_dump version 18.6

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Data for Name: users; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.users (id, name, email, email_verified, image, created_at, updated_at) FROM stdin;
01d6834f-1a70-425b-b839-24a00aa84047	Test User	asadqadri239@gmail.com	f	\N	2026-11-26 01:26:53.743+05	2026-11-26 01:26:53.743+05
4969a58e-413d-48f3-b99f-a754f6c8868c	asad	ha6308835@gmail.com	f	\N	2026-12-02 00:58:39.097+05	2026-12-02 00:58:39.097+05
188da587-71e7-4915-be90-70940260fbf4	asad Azeem	ha630883@gmail.com	f	\N	2026-12-02 02:36:08.812+05	2026-12-02 02:36:08.812+05
\.


--
-- Data for Name: accounts; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.accounts (id, account_id, provider_id, user_id, access_token, refresh_token, id_token, access_token_expires_at, refresh_token_expires_at, scope, password, created_at, updated_at) FROM stdin;
451e18e2-84f6-47d5-b045-ca83648a3659	01d6834f-1a70-425b-b839-24a00aa84047	credential	01d6834f-1a70-425b-b839-24a00aa84047	\N	\N	\N	\N	\N	\N	2cfc6d2da5581c5245148e0faf8d58a5:dd2321dd3742ba49fbf6b245e374ac927650992004fb154d7ef46bd0a066376e5c6d0e7d2297605c9ebac9d6fe76bda8882cfa509e365aff258e186f6d26e413	2026-11-25 20:26:53.786	2026-11-25 20:26:53.786
149558be-249a-4693-b0bc-5655037bd7a3	4969a58e-413d-48f3-b99f-a754f6c8868c	credential	4969a58e-413d-48f3-b99f-a754f6c8868c	\N	\N	\N	\N	\N	\N	1f2c0630e9a973091b9ab99c9ecf8bb6:855ad28cc13cd3e040bfc358a7a2795944d6850324d0a9d9df02c1299dbd647f4b66af7e306418fdb3d5befb60fc22aa90b1ca9d16dd9d8574f5cba9fd175886	2026-12-01 19:58:39.109	2026-12-01 19:58:39.109
2bcfab15-390c-4917-8126-98f15bf15530	188da587-71e7-4915-be90-70940260fbf4	credential	188da587-71e7-4915-be90-70940260fbf4	\N	\N	\N	\N	\N	\N	9d7aaf833d73a01293861ba8de5a53b4:77d95480c4b6a51a3be60baf4a0bea9641600de67918c718e54944569c71c09c437adf3424bb43c5b79f66fe60ef24966efee168fc8401082efee8bc9aec1fd9	2026-12-01 21:36:08.83	2026-12-01 21:36:08.83
\.


--
-- Data for Name: organizations; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.organizations (id, name, slug, created_by, created_at, updated_at) FROM stdin;
e4649eb2-c95c-42e5-8230-df81d5bd9ee7	alharam furniture	alharam-furniture-a0be50e9	01d6834f-1a70-425b-b839-24a00aa84047	2026-11-26 21:31:24.508664+05	2026-11-26 21:31:24.508664+05
64844bee-b239-429a-8e19-4b887c9ea9ef	al haram	al-haram-4f9c0e4b	01d6834f-1a70-425b-b839-24a00aa84047	2026-11-26 21:32:12.31316+05	2026-11-26 21:32:12.31316+05
67907138-75a2-4d98-9735-b710165ac721	Royal Furniture	royal-furniture-ecdf9c5f	188da587-71e7-4915-be90-70940260fbf4	2026-12-02 02:37:08.080051+05	2026-12-02 02:37:08.080051+05
\.


--
-- Data for Name: product_categories; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.product_categories (id, name, slug, description, is_active, created_at) FROM stdin;
ba467622-f959-463d-995d-ea1d6fa6ae1c	Sofas	sofas	Sofa and couch furniture	t	2026-11-26 23:14:09.87752+05
1737a43a-0d7c-414b-bdb0-e075dec96730	Beds	beds	Bedroom beds	t	2026-11-26 23:14:09.87752+05
c2b7116a-2748-4e48-b5b5-305e38d4b92f	Chairs	chairs	Chairs and seating furniture	t	2026-11-26 23:14:09.87752+05
534d5ea9-bbaa-4f96-80a6-d97943225a57	Tables	tables	Dining and coffee tables	t	2026-11-26 23:14:09.87752+05
92ef4597-5c96-4397-a28f-c6bfc0a7604f	Wardrobes	wardrobes	Wardrobes and storage furniture	t	2026-11-26 23:14:09.87752+05
5801f587-c84a-43c8-b557-2b70e93601d8	Other	other	Other furniture products	t	2026-11-26 23:14:09.87752+05
\.


--
-- Data for Name: stores; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.stores (id, organization_id, name, slug, description, is_active, created_at, updated_at) FROM stdin;
419e50e0-85fe-4996-9bf8-99b68a0b595f	e4649eb2-c95c-42e5-8230-df81d5bd9ee7	alharam furniture	alharam-furniture-a0be50e9	Official hosted furniture showroom	t	2026-11-26 21:51:28.551967+05	2026-11-26 21:51:28.551967+05
e337b4c0-c4ea-46a5-a314-f2db0a4bcab2	64844bee-b239-429a-8e19-4b887c9ea9ef	al haram	al-haram-4f9c0e4b	Official hosted furniture showroom	t	2026-11-26 21:51:28.551967+05	2026-11-26 21:51:28.551967+05
da18d370-ee23-4864-bef5-f5fcdc1ac9cf	67907138-75a2-4d98-9735-b710165ac721	Royal Furniture	royal-furniture-ecdf9c5f	Official hosted furniture showroom	t	2026-12-02 02:37:08.080051+05	2026-12-02 02:37:08.080051+05
\.


--
-- Data for Name: products; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.products (id, organization_id, store_id, category_id, name, slug, description, width_mm, height_mm, depth_mm, price, currency, status, created_at, updated_at) FROM stdin;
c55b7513-0741-4cbe-b9b8-dcab5af7d84c	e4649eb2-c95c-42e5-8230-df81d5bd9ee7	419e50e0-85fe-4996-9bf8-99b68a0b595f	1737a43a-0d7c-414b-bdb0-e075dec96730	Double Bed	bed-4b47d476	test product	5.00	6.00	6.00	25000.00	PKR	published	2026-11-26 23:44:31.747271+05	2026-12-02 00:15:59.578+05
c8a27106-c664-4fd1-9ad6-d5cf6ad98075	67907138-75a2-4d98-9735-b710165ac721	da18d370-ee23-4864-bef5-f5fcdc1ac9cf	ba467622-f959-463d-995d-ea1d6fa6ae1c	Sofa	sofa-8c695752	3rd product	6.00	5.00	7.00	20000.00	PKR	published	2026-12-02 03:10:22.913605+05	2026-12-02 03:10:22.913605+05
\.


--
-- Data for Name: analytics_events; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.analytics_events (id, store_id, product_id, event_type, session_id, metadata, created_at) FROM stdin;
\.


--
-- Data for Name: api_keys; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.api_keys (id, organization_id, created_by, name, key_prefix, key_hash, last_used_at, expires_at, revoked_at, created_at) FROM stdin;
375608f2-f4f2-4f1a-9072-2dc11686d578	e4649eb2-c95c-42e5-8230-df81d5bd9ee7	01d6834f-1a70-425b-b839-24a00aa84047	My Website Integration	far_live_574c9c0e229c	8460736e93586e861eb97c286763fd213efc7e646b1c72aa1973a787e345e899	\N	\N	\N	2026-12-04 22:54:36.277925+05
109cedbf-8e90-48f9-a0af-697b2b954f64	e4649eb2-c95c-42e5-8230-df81d5bd9ee7	01d6834f-1a70-425b-b839-24a00aa84047	My Website Integration	far_live_4d30308a8930	efdf267b8fdf021dc694dbb64f6dc471e9f0709152e8b7c9b1274e2409b2d838	\N	\N	\N	2026-12-05 00:53:56.308855+05
692a72f0-5108-4706-b92d-aa77d5327529	e4649eb2-c95c-42e5-8230-df81d5bd9ee7	01d6834f-1a70-425b-b839-24a00aa84047	My Website Integration	far_live_e867e235484c	6f11395e25c90346a7237dab34b387af50156b64faeea1a52c850a71917b44df	2026-12-04 22:45:21.349+05	\N	2026-12-05 01:04:57.326+05	2026-12-04 01:04:42.872351+05
605f4c9b-ca80-422d-b0d1-ed072f78d9a5	e4649eb2-c95c-42e5-8230-df81d5bd9ee7	01d6834f-1a70-425b-b839-24a00aa84047	asad	far_live_a0342c29362a	894fc990d307d04e28ff8428fc9f60373a225f8dd2b1e12c4a89d8b79a0c0a45	\N	\N	\N	2026-12-05 01:14:23.634634+05
2edd484a-c2cb-4d46-bdc6-d0a44909d1b2	e4649eb2-c95c-42e5-8230-df81d5bd9ee7	01d6834f-1a70-425b-b839-24a00aa84047	as	far_live_0e628cb87b66	650f5b76c282e0f16a04772b3631b14ace94dbb06dad95151a49deacf5c39837	2026-12-05 02:19:43.597+05	\N	\N	2026-12-05 02:16:58.333752+05
\.


--
-- Data for Name: product_assets; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.product_assets (id, product_id, type, status, file_name, storage_key, mime_type, file_size, metadata, is_primary, created_at, updated_at) FROM stdin;
647935a8-7809-471a-9c0a-987129569db4	c55b7513-0741-4cbe-b9b8-dcab5af7d84c	model_3d	ready	double-bed-with-headboard.glb	products/c55b7513-0741-4cbe-b9b8-dcab5af7d84c/models/cd9ce007-ca7a-4c95-ab03-454287e9cf8e.glb	application/octet-stream	1821028	\N	f	2026-11-29 17:32:08.13051	2026-11-29 12:32:15.784
d2321a25-efc6-434c-b5b2-3fa6ebd15b3c	c55b7513-0741-4cbe-b9b8-dcab5af7d84c	image	pending	Daraz_11.11_Banner_750x478.jpg	products/c55b7513-0741-4cbe-b9b8-dcab5af7d84c/images/39835c81-8343-4002-9d8b-b0dc31d82928.jpg	image/jpeg	82499	\N	f	2026-11-28 23:06:33.89726	2026-11-28 23:06:33.89726
80a21e39-92a8-4b42-bd90-e466f699c061	c55b7513-0741-4cbe-b9b8-dcab5af7d84c	image	pending	Daraz_11.11_Banner_750x478.jpg	products/c55b7513-0741-4cbe-b9b8-dcab5af7d84c/images/3ba5e000-18df-4397-bd5f-15c87acdb7ea.jpg	image/jpeg	82499	\N	f	2026-11-28 23:06:47.353444	2026-11-28 23:06:47.353444
0c3a3693-8a77-445a-8d42-42094dad7ee9	c55b7513-0741-4cbe-b9b8-dcab5af7d84c	image	pending	Daraz_11.11_Banner_750x478.jpg	products/c55b7513-0741-4cbe-b9b8-dcab5af7d84c/images/dea4f531-a0fe-464b-955a-567b2342ebdf.jpg	image/jpeg	82499	\N	f	2026-11-28 23:06:48.433904	2026-11-28 23:06:48.433904
38a9154a-79b6-4297-a1a8-52c4e794bf39	c8a27106-c664-4fd1-9ad6-d5cf6ad98075	model_3d	ready	cd9ce007-ca7a-4c95-ab03-454287e9cf8e.glb	products/c8a27106-c664-4fd1-9ad6-d5cf6ad98075/models/ac196d69-7219-4398-a7cd-a3f209dc8b56.glb	application/octet-stream	1821028	\N	f	2026-12-02 03:12:34.68019	2026-12-01 22:12:40.449
155521b4-9d58-4944-8f1c-6bdd28bc5ee7	c8a27106-c664-4fd1-9ad6-d5cf6ad98075	image	ready	images (3).jpeg	products/c8a27106-c664-4fd1-9ad6-d5cf6ad98075/images/3cf49f45-38ec-498e-bf5e-b9520c78cbac.jpg	image/jpeg	4046	\N	t	2026-12-02 03:14:17.10886	2026-12-01 22:14:18.866
b1560067-1733-4122-9105-959685269725	c8a27106-c664-4fd1-9ad6-d5cf6ad98075	image	ready	images (2).jpeg	products/c8a27106-c664-4fd1-9ad6-d5cf6ad98075/images/86e4a330-8b31-4056-ab83-4f5f6a21b0c0.jpg	image/jpeg	8938	\N	f	2026-12-03 00:04:44.441028	2026-12-02 19:04:48.663
5daa19f8-c4fd-47d3-b890-4ab7067bf964	c8a27106-c664-4fd1-9ad6-d5cf6ad98075	image	ready	images (1).jpeg	products/c8a27106-c664-4fd1-9ad6-d5cf6ad98075/images/c56b4cfd-cf6d-460c-9d96-07c8fa0fcf2f.jpg	image/jpeg	2868	\N	f	2026-12-03 00:04:48.788088	2026-12-02 19:04:50.392
71e58619-d4ac-4eec-b6ac-b6f6c633d0c6	c8a27106-c664-4fd1-9ad6-d5cf6ad98075	image	ready	images.jpeg	products/c8a27106-c664-4fd1-9ad6-d5cf6ad98075/images/1782f611-feb2-4ea1-9360-3fc3c4ad34ed.jpg	image/jpeg	2554	\N	f	2026-12-03 00:04:50.483182	2026-12-02 19:04:52.193
b025bdc4-9f6a-43ee-a38f-0b4ad9f64120	c55b7513-0741-4cbe-b9b8-dcab5af7d84c	image	pending	Daraz_11.11_Banner_750x478.jpg	products/c55b7513-0741-4cbe-b9b8-dcab5af7d84c/images/cc552a82-9d3e-4506-8964-825fccb22ffe.jpg	image/jpeg	82499	\N	f	2026-11-28 23:06:55.820991	2026-11-28 23:06:55.820991
a19cfd45-d916-4ed2-9f7a-075cd77629e1	c55b7513-0741-4cbe-b9b8-dcab5af7d84c	image	ready	images (6).jpeg	products/c55b7513-0741-4cbe-b9b8-dcab5af7d84c/images/d2dbce73-b9be-4e99-b360-a8ce79c86f66.jpg	image/jpeg	22650	\N	f	2026-12-03 00:07:46.683705	2026-12-02 19:07:48.966
28f45cf9-515b-4b08-ae5b-d41149751a26	c55b7513-0741-4cbe-b9b8-dcab5af7d84c	image	ready	images (5).jpeg	products/c55b7513-0741-4cbe-b9b8-dcab5af7d84c/images/4a80abc2-4886-4ae4-b40d-286590d97837.jpg	image/jpeg	19560	\N	f	2026-12-03 00:07:49.050181	2026-12-02 19:07:50.77
dc4238d1-c4a4-4e03-91be-5e8d9ba489b0	c55b7513-0741-4cbe-b9b8-dcab5af7d84c	image	ready	images (4).jpeg	products/c55b7513-0741-4cbe-b9b8-dcab5af7d84c/images/12afe02c-dc1a-4006-bc64-9008ca9d436d.jpg	image/jpeg	15040	\N	t	2026-12-03 00:07:50.865123	2026-12-02 19:07:52.905
\.


--
-- Data for Name: asset_processing_jobs; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.asset_processing_jobs (id, asset_id, status, job_type, error_message, started_at, completed_at, created_at) FROM stdin;
\.


--
-- Data for Name: asset_versions; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.asset_versions (id, asset_id, version_number, storage_key, file_size, metadata, is_approved, created_at) FROM stdin;
\.


--
-- Data for Name: embed_allowed_domains; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.embed_allowed_domains (id, store_id, domain, is_active, created_at) FROM stdin;
7dfa5505-1c2a-4b5b-a3d2-824f1963f7f1	419e50e0-85fe-4996-9bf8-99b68a0b595f	ecommerce-web-six-murex.vercel.app	t	2026-12-05 01:33:27.852526
4c5ca42d-b97d-4557-8cae-b328d97ad94f	419e50e0-85fe-4996-9bf8-99b68a0b595f	localhost	t	2026-12-08 00:03:23.349275
a0512212-22a4-494c-b952-1ad6a275adde	419e50e0-85fe-4996-9bf8-99b68a0b595f	192.168.100.137	t	2026-12-08 01:44:45.924751
\.


--
-- Data for Name: embed_configs; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.embed_configs (id, store_id, is_enabled, theme, show_ar_button, created_at, updated_at) FROM stdin;
fa576a1e-88a9-4544-aa21-b6bbb6811323	419e50e0-85fe-4996-9bf8-99b68a0b595f	t	dark	t	2026-12-05 01:28:12.342051	2026-12-07 20:16:45.153
\.


--
-- Data for Name: memberships; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.memberships (id, organization_id, user_id, role, created_at) FROM stdin;
acc40291-ea0e-408b-ae63-9d0dd66398d3	e4649eb2-c95c-42e5-8230-df81d5bd9ee7	01d6834f-1a70-425b-b839-24a00aa84047	owner	2026-11-26 21:31:24.508664+05
4316f921-a098-4d9f-9275-7cdeb2c391f4	64844bee-b239-429a-8e19-4b887c9ea9ef	01d6834f-1a70-425b-b839-24a00aa84047	owner	2026-11-26 21:32:12.31316+05
0eb319bb-515e-42ca-9a91-2fc63ad99101	67907138-75a2-4d98-9735-b710165ac721	188da587-71e7-4915-be90-70940260fbf4	owner	2026-12-02 02:37:08.080051+05
\.


--
-- Data for Name: modeling_requests; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.modeling_requests (id, organization_id, product_id, status, title, description, width_mm, height_mm, depth_mm, submitted_at, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: model_approvals; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.model_approvals (id, modeling_request_id, asset_version_id, approved_by, is_approved, feedback, created_at) FROM stdin;
\.


--
-- Data for Name: modeling_jobs; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.modeling_jobs (id, modeling_request_id, assigned_to, status, priority, started_at, completed_at, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: modeling_request_files; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.modeling_request_files (id, modeling_request_id, file_name, storage_key, mime_type, file_size, photo_angle, created_at) FROM stdin;
\.


--
-- Data for Name: modeling_revisions; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.modeling_revisions (id, modeling_request_id, asset_version_id, revision_number, change_description, status, created_at, completed_at) FROM stdin;
\.


--
-- Data for Name: organization_invitations; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.organization_invitations (id, organization_id, email, role, token_hash, invited_by, expires_at, accepted_at, created_at) FROM stdin;
\.


--
-- Data for Name: organization_join_requests; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.organization_join_requests (id, organization_id, user_id, status, message, reviewed_at, created_at) FROM stdin;
\.


--
-- Data for Name: quality_checks; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.quality_checks (id, modeling_request_id, asset_version_id, check_name, is_passed, notes, checked_at) FROM stdin;
\.


--
-- Data for Name: sessions; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.sessions (id, expires_at, token, created_at, updated_at, ip_address, user_agent, user_id) FROM stdin;
009ef10f-e0c5-4ad8-8a2f-64e5c7d02006	2026-12-02 20:26:53.826	RczEaCoU0BZJvC2SHQlsla1vBB3CkdD0	2026-11-25 20:26:53.827	2026-11-25 20:26:53.827	0000:0000:0000:0000:0000:0000:0000:0000	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36	01d6834f-1a70-425b-b839-24a00aa84047
3d39838a-327e-4931-b8a4-b09166996358	2026-12-02 20:38:34.077	EqKzQgG2THFLoOdtjQFq89fMsnPw9JdW	2026-11-25 20:38:34.079	2026-11-25 20:38:34.079	0000:0000:0000:0000:0000:0000:0000:0000	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36	01d6834f-1a70-425b-b839-24a00aa84047
e1894b99-0b86-4772-85eb-a362b71dc202	2026-12-05 18:12:07.263	YlVbe0Q1K8LaL8gnZMvVQkknvKTbACYs	2026-11-28 18:12:07.264	2026-11-28 18:12:07.264	0000:0000:0000:0000:0000:0000:0000:0000	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36	01d6834f-1a70-425b-b839-24a00aa84047
d1fe096f-16c4-4fbc-8a97-3079f7ccdee6	2026-12-05 18:12:12.56	rFuc38AuxiXQjAWmbYH1rkvxU1VTGAw9	2026-11-28 18:12:12.56	2026-11-28 18:12:12.56	0000:0000:0000:0000:0000:0000:0000:0000	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36	01d6834f-1a70-425b-b839-24a00aa84047
80e0cbb6-51ec-49f8-b37d-1ca84b0188b2	2026-12-14 17:19:41.175	N4tcUvbRewbMbgGIEw9BoHEb8C1pvmLx	2026-12-07 17:19:41.175	2026-12-07 17:19:41.175	0000:0000:0000:0000:0000:0000:0000:0000	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36	4969a58e-413d-48f3-b99f-a754f6c8868c
1f41bc76-9a41-4d17-9a2b-19473f8339d6	2026-12-14 17:19:52.027	zH6vMKkz6W6T2tIOWnoHRMVMeybodyjG	2026-12-07 17:19:52.028	2026-12-07 17:19:52.028	0000:0000:0000:0000:0000:0000:0000:0000	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36	4969a58e-413d-48f3-b99f-a754f6c8868c
888253e7-e50e-42ed-b0c9-58ed8d597ae6	2026-12-06 14:05:57.698	A460lhEh960SBccwafHlJ9J1fDKGDr6N	2026-11-29 14:05:57.699	2026-11-29 14:05:57.699	0000:0000:0000:0000:0000:0000:0000:0000	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Code/1.146.0 Chrome/150.0.7871.250 Electron/43.8.6 Safari/537.36	01d6834f-1a70-425b-b839-24a00aa84047
fd7c8d72-f878-47d1-b77b-3b9b32a8f417	2026-12-06 14:06:03.428	8Hg1qqSnvQXBhtMgbmaKcURj1Fef8xtx	2026-11-29 14:06:03.429	2026-11-29 14:06:03.429	0000:0000:0000:0000:0000:0000:0000:0000	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Code/1.146.0 Chrome/150.0.7871.250 Electron/43.8.6 Safari/537.36	01d6834f-1a70-425b-b839-24a00aa84047
8cb1d0d4-503a-4953-bf68-6dedc1e3f000	2026-12-08 18:46:07.525	mniPuWJboeYMWEFT2K8OPSJmQpMDYRU6	2026-11-26 16:41:30.174	2026-12-01 18:46:07.525	0000:0000:0000:0000:0000:0000:0000:0000	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36	01d6834f-1a70-425b-b839-24a00aa84047
8097a872-854c-4d68-9696-cb3636d9aa93	2026-12-08 19:32:25.428	rYATIssGrrwOc8MRzFHxgWDNkXhxJiYV	2026-12-01 19:32:25.429	2026-12-01 19:32:25.429	0000:0000:0000:0000:0000:0000:0000:0000	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36	01d6834f-1a70-425b-b839-24a00aa84047
34fe3c70-d84f-4f43-9c86-c875d045db12	2026-12-08 19:59:10.933	7v9qzle1zJnaMfQE944ifUB3EKQMBShy	2026-12-01 19:59:10.934	2026-12-01 19:59:10.934	0000:0000:0000:0000:0000:0000:0000:0000	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36	4969a58e-413d-48f3-b99f-a754f6c8868c
44cd66ae-43fe-4bdb-b747-2695947dfad4	2026-12-08 20:02:23.134	XxERaatdh12HC2YUT7KR35Z93IF82CuM	2026-12-01 20:02:23.134	2026-12-01 20:02:23.134	0000:0000:0000:0000:0000:0000:0000:0000	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36	01d6834f-1a70-425b-b839-24a00aa84047
d14554e8-f519-4a7e-ab11-a5181dbf220c	2026-12-08 20:12:50.891	MkQjR25hmzzhBChPaf3OzlFr0ie5t3Iw	2026-12-01 20:12:50.891	2026-12-01 20:12:50.891	0000:0000:0000:0000:0000:0000:0000:0000	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36	4969a58e-413d-48f3-b99f-a754f6c8868c
e597ceb9-1258-44b7-8667-38741ff15e2c	2026-12-08 20:13:00.405	RuWgLkVQUOQZ4JbHHrMIe7ccIpnAnM9c	2026-12-01 20:13:00.406	2026-12-01 20:13:00.406	0000:0000:0000:0000:0000:0000:0000:0000	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36	4969a58e-413d-48f3-b99f-a754f6c8868c
bdd88fbd-cc91-4c69-9913-1728c570f70b	2026-12-09 19:05:48.353	dkGSaUiqUsZInHHB6lWbw9kBlZAybwPl	2026-12-02 19:05:48.354	2026-12-02 19:05:48.354	0000:0000:0000:0000:0000:0000:0000:0000	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36	01d6834f-1a70-425b-b839-24a00aa84047
f9ec63d4-16e6-40ed-a26e-76eed4273426	2026-12-11 19:53:56.263	LHEc2ooUxGdBl1j1UfrE7c5TmzP2yhGB	2026-12-02 19:05:55.442	2026-12-04 19:53:56.263	0000:0000:0000:0000:0000:0000:0000:0000	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36	01d6834f-1a70-425b-b839-24a00aa84047
6b6f89b9-f505-4e10-b9f1-9ff34c91b87c	2026-12-14 18:50:50.747	qOui44Tp99sPqs5mhZkDvXJfgyfjFQzy	2026-12-07 18:50:50.748	2026-12-07 18:50:50.748	0000:0000:0000:0000:0000:0000:0000:0000	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36	188da587-71e7-4915-be90-70940260fbf4
845346e0-3f09-4099-b6d1-37440441c3f9	2026-12-14 18:52:19.169	U9FZT5DZ0Np5GZYF1REyVAU1T35swTYU	2026-12-07 18:52:19.169	2026-12-07 18:52:19.169	0000:0000:0000:0000:0000:0000:0000:0000	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36	01d6834f-1a70-425b-b839-24a00aa84047
\.


--
-- Data for Name: storefront_settings; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.storefront_settings (id, store_id, logo_url, primary_color, description, is_published, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: verifications; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.verifications (id, identifier, value, expires_at, created_at, updated_at) FROM stdin;
\.


--
-- Name: __drizzle_migrations_id_seq; Type: SEQUENCE SET; Schema: drizzle; Owner: -
--

SELECT pg_catalog.setval('drizzle.__drizzle_migrations_id_seq', 12, true);


--
-- PostgreSQL database dump complete
--

\unrestrict UaIbhurY50S06FdCsq5WFseQdpYeNAdqUhygYmhvORbLyXq6YjHdeHJNUnHHJ1C

