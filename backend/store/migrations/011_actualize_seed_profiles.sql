-- Fill missing mandatory profile fields for seeded users without overwriting user edits.

UPDATE users SET
    telegram_handle = CASE WHEN telegram_handle = '' THEN 'admin_north' ELSE telegram_handle END,
    full_name = CASE WHEN full_name = '' THEN 'Ayaan North' ELSE full_name END,
    nickname = CASE WHEN nickname = '' THEN 'admin_north' ELSE nickname END,
    avatar_url = CASE WHEN avatar_url = '' THEN '/mocks/avatar-ayaan.jpg' ELSE avatar_url END,
    banner_url = CASE WHEN banner_url = '' THEN '/mocks/cover-ayaan.jpg' ELSE banner_url END,
    country = CASE WHEN country = '' THEN 'Россия' ELSE country END,
    city = CASE WHEN city = '' THEN 'Якутск' ELSE city END,
    bio = CASE WHEN bio = '' THEN 'Founder of New-North. Love coding and hiking in Lena Pillars.' ELSE bio END,
    occupation = CASE WHEN occupation = '' THEN 'Основатель продукта' ELSE occupation END,
    company = CASE WHEN company = '' THEN 'New-North' ELSE company END,
    club_offers = CASE WHEN cardinality(club_offers) = 0 THEN ARRAY['Открыт к общению', 'Готов помочь советом', 'Готов выпить кофе']::TEXT[] ELSE array_replace(array_replace(club_offers, 'Могу показать офис', 'Могу показать город'), 'Могу менторить', 'Могу поменторить') END,
    roles = CASE WHEN cardinality(roles) = 0 THEN ARRAY['Основатель', 'Люблю кофе', 'Северянин']::TEXT[] ELSE roles END,
    hobbies = CASE WHEN cardinality(hobbies) = 0 THEN ARRAY['Походы', 'Шахматы', 'Музыка']::TEXT[] ELSE hobbies END,
    links = CASE WHEN cardinality(links) = 0 THEN ARRAY['https://new-north.ru']::TEXT[] ELSE links END,
    github_url = CASE WHEN github_url = '' THEN 'https://github.com/ayaan-north' ELSE github_url END
WHERE id = 'u1';

UPDATE users SET
    telegram_handle = CASE WHEN telegram_handle = '' THEN 'lena_dev' ELSE telegram_handle END,
    full_name = CASE WHEN full_name = '' THEN 'Lena Petrov' ELSE full_name END,
    nickname = CASE WHEN nickname = '' THEN 'lena_dev' ELSE nickname END,
    avatar_url = CASE WHEN avatar_url = '' THEN '/mocks/avatar-lena.jpg' ELSE avatar_url END,
    banner_url = CASE WHEN banner_url = '' THEN '/mocks/cover-lena.jpg' ELSE banner_url END,
    country = CASE WHEN country = '' THEN 'Россия' ELSE country END,
    city = CASE WHEN city = '' THEN 'Якутск' ELSE city END,
    bio = CASE WHEN bio = '' THEN 'Фронтенд и горы. Пишу о коде и путешествиях по Якутии.' ELSE bio END,
    occupation = CASE WHEN occupation = '' THEN 'Frontend-разработчик' ELSE occupation END,
    company = CASE WHEN company = '' THEN 'Северная студия' ELSE company END,
    club_offers = CASE WHEN cardinality(club_offers) = 0 THEN ARRAY['Открыт к общению', 'Хочу дружить', 'Могу показать город']::TEXT[] ELSE array_replace(array_replace(club_offers, 'Могу показать офис', 'Могу показать город'), 'Могу менторить', 'Могу поменторить') END,
    roles = CASE WHEN cardinality(roles) = 0 THEN ARRAY['Разработчик', 'Люблю кофе']::TEXT[] ELSE roles END,
    hobbies = CASE WHEN cardinality(hobbies) = 0 THEN ARRAY['Походы', 'Книги']::TEXT[] ELSE hobbies END,
    links = CASE WHEN cardinality(links) = 0 THEN ARRAY['https://github.com/lena-dev']::TEXT[] ELSE links END,
    github_url = CASE WHEN github_url = '' THEN 'https://github.com/lena-dev' ELSE github_url END
WHERE id = 'u2';

UPDATE users SET
    telegram_handle = CASE WHEN telegram_handle = '' THEN 'sardaana_design' ELSE telegram_handle END,
    full_name = CASE WHEN full_name = '' THEN 'Сардана Алексеева' ELSE full_name END,
    nickname = CASE WHEN nickname = '' THEN 'sardaana_design' ELSE nickname END,
    avatar_url = CASE WHEN avatar_url = '' THEN '/mocks/avatar-sardaana.jpg' ELSE avatar_url END,
    banner_url = CASE WHEN banner_url = '' THEN '/mocks/cover-sardaana.jpg' ELSE banner_url END,
    country = CASE WHEN country = '' THEN 'Россия' ELSE country END,
    city = CASE WHEN city = '' THEN 'Москва' ELSE city END,
    bio = CASE WHEN bio = '' THEN 'Продуктовый дизайнер. Исследую локальные сообщества и понятные цифровые сервисы.' ELSE bio END,
    occupation = CASE WHEN occupation = '' THEN 'Продуктовый дизайнер' ELSE occupation END,
    company = CASE WHEN company = '' THEN 'Freelance' ELSE company END,
    club_offers = CASE WHEN cardinality(club_offers) = 0 THEN ARRAY['Готов помочь советом', 'Готов выпить кофе', 'Могу поменторить']::TEXT[] ELSE array_replace(array_replace(club_offers, 'Могу показать офис', 'Могу показать город'), 'Могу менторить', 'Могу поменторить') END,
    roles = CASE WHEN cardinality(roles) = 0 THEN ARRAY['Дизайнер', 'Северянин']::TEXT[] ELSE roles END,
    hobbies = CASE WHEN cardinality(hobbies) = 0 THEN ARRAY['Музыка', 'Фотография', 'Путешествия']::TEXT[] ELSE hobbies END,
    links = CASE WHEN cardinality(links) = 0 THEN ARRAY['https://sardaana.design']::TEXT[] ELSE links END,
    github_url = CASE WHEN github_url = '' THEN 'https://github.com/sardaana-design' ELSE github_url END
WHERE id = 'u3';

UPDATE users SET
    telegram_handle = CASE WHEN telegram_handle = '' THEN 'aysen_dev' ELSE telegram_handle END,
    full_name = CASE WHEN full_name = '' THEN 'Айсен Николаев' ELSE full_name END,
    nickname = CASE WHEN nickname = '' THEN 'aysen_dev' ELSE nickname END,
    avatar_url = CASE WHEN avatar_url = '' THEN '/mocks/avatar-ayaan.jpg' ELSE avatar_url END,
    banner_url = CASE WHEN banner_url = '' THEN '/mocks/cover-ayaan.jpg' ELSE banner_url END,
    country = CASE WHEN country = '' THEN 'Россия' ELSE country END,
    city = CASE WHEN city = '' THEN 'Якутск' ELSE city END,
    bio = CASE WHEN bio = '' THEN 'Backend-разработчик. Люблю Go, северные походы и настольные игры.' ELSE bio END,
    occupation = CASE WHEN occupation = '' THEN 'Backend-разработчик' ELSE occupation END,
    company = CASE WHEN company = '' THEN 'Северный код' ELSE company END,
    club_offers = CASE WHEN cardinality(club_offers) = 0 THEN ARRAY['Могу поменторить', 'Готов выпить кофе']::TEXT[] ELSE array_replace(array_replace(club_offers, 'Могу показать офис', 'Могу показать город'), 'Могу менторить', 'Могу поменторить') END,
    roles = CASE WHEN cardinality(roles) = 0 THEN ARRAY['Трудоголик', 'Сова', 'Linux']::TEXT[] ELSE roles END,
    hobbies = CASE WHEN cardinality(hobbies) = 0 THEN ARRAY['Пет-проекты', 'Настолки', 'Книги']::TEXT[] ELSE hobbies END,
    links = CASE WHEN cardinality(links) = 0 THEN ARRAY['https://github.com/aysen-dev']::TEXT[] ELSE links END,
    github_url = CASE WHEN github_url = '' THEN 'https://github.com/aysen-dev' ELSE github_url END
WHERE id = 'u4';

UPDATE users SET
    telegram_handle = CASE WHEN telegram_handle = '' THEN 'masha_pm' ELSE telegram_handle END,
    full_name = CASE WHEN full_name = '' THEN 'Мария Иванова' ELSE full_name END,
    nickname = CASE WHEN nickname = '' THEN 'masha_pm' ELSE nickname END,
    avatar_url = CASE WHEN avatar_url = '' THEN '/mocks/avatar-lena.jpg' ELSE avatar_url END,
    banner_url = CASE WHEN banner_url = '' THEN '/mocks/cover-lena.jpg' ELSE banner_url END,
    country = CASE WHEN country = '' THEN 'Россия' ELSE country END,
    city = CASE WHEN city = '' THEN 'Санкт-Петербург' ELSE city END,
    bio = CASE WHEN bio = '' THEN 'Продуктовый менеджер в Drivee. Люблю путешествия и хороший кофе.' ELSE bio END,
    occupation = CASE WHEN occupation = '' THEN 'Product manager' ELSE occupation END,
    company = CASE WHEN company = '' THEN 'Drivee' ELSE company END,
    club_offers = CASE WHEN cardinality(club_offers) = 0 THEN ARRAY['Могу показать город', 'Открыт к общению']::TEXT[] ELSE array_replace(array_replace(club_offers, 'Могу показать офис', 'Могу показать город'), 'Могу менторить', 'Могу поменторить') END,
    roles = CASE WHEN cardinality(roles) = 0 THEN ARRAY['Оптимист', 'Трудоголик', 'Люблю людей']::TEXT[] ELSE roles END,
    hobbies = CASE WHEN cardinality(hobbies) = 0 THEN ARRAY['Путешествую', 'Йога', 'Музыка']::TEXT[] ELSE hobbies END,
    links = CASE WHEN cardinality(links) = 0 THEN ARRAY['https://t.me/masha_pm']::TEXT[] ELSE links END
WHERE id = 'u5';

UPDATE users SET
    telegram_handle = CASE WHEN telegram_handle = '' THEN 'alina_design' ELSE telegram_handle END,
    full_name = CASE WHEN full_name = '' THEN 'Алина Ким' ELSE full_name END,
    nickname = CASE WHEN nickname = '' THEN 'alina_design' ELSE nickname END,
    avatar_url = CASE WHEN avatar_url = '' THEN '/mocks/avatar-sardaana.jpg' ELSE avatar_url END,
    banner_url = CASE WHEN banner_url = '' THEN '/mocks/cover-sardaana.jpg' ELSE banner_url END,
    country = CASE WHEN country = '' THEN 'Казахстан' ELSE country END,
    city = CASE WHEN city = '' THEN 'Алматы' ELSE city END,
    bio = CASE WHEN bio = '' THEN 'Продуктовый дизайнер и фотограф. Ищу ментора и новые коллаборации.' ELSE bio END,
    occupation = CASE WHEN occupation = '' THEN 'Продуктовый дизайнер' ELSE occupation END,
    company = CASE WHEN company = '' THEN 'Freelance' ELSE company END,
    club_offers = CASE WHEN cardinality(club_offers) = 0 THEN ARRAY['Готов помочь советом', 'Ищу ментора']::TEXT[] ELSE array_replace(array_replace(club_offers, 'Могу показать офис', 'Могу показать город'), 'Могу менторить', 'Могу поменторить') END,
    roles = CASE WHEN cardinality(roles) = 0 THEN ARRAY['Экспериментатор', 'Кофе', 'Сова']::TEXT[] ELSE roles END,
    hobbies = CASE WHEN cardinality(hobbies) = 0 THEN ARRAY['Фотографирую', 'Аниме', 'Танцы']::TEXT[] ELSE hobbies END,
    links = CASE WHEN cardinality(links) = 0 THEN ARRAY['https://alina.design']::TEXT[] ELSE links END
WHERE id = 'u6';

UPDATE users SET
    telegram_handle = CASE WHEN telegram_handle = '' THEN 'timur_go' ELSE telegram_handle END,
    full_name = CASE WHEN full_name = '' THEN 'Тимур Соколов' ELSE full_name END,
    nickname = CASE WHEN nickname = '' THEN 'timur_go' ELSE nickname END,
    avatar_url = CASE WHEN avatar_url = '' THEN '/mocks/avatar-placeholder.jpg' ELSE avatar_url END,
    banner_url = CASE WHEN banner_url = '' THEN '/mocks/cover-placeholder.jpg' ELSE banner_url END,
    country = CASE WHEN country = '' THEN 'Россия' ELSE country END,
    city = CASE WHEN city = '' THEN 'Москва' ELSE city END,
    bio = CASE WHEN bio = '' THEN 'Go-разработчик в Яндексе. Пишу код, катаюсь на велосипеде и смотрю в космос.' ELSE bio END,
    occupation = CASE WHEN occupation = '' THEN 'Go-разработчик' ELSE occupation END,
    company = CASE WHEN company = '' THEN 'Яндекс' ELSE company END,
    club_offers = CASE WHEN cardinality(club_offers) = 0 THEN ARRAY['Могу показать город', 'Хочу дружить']::TEXT[] ELSE array_replace(array_replace(club_offers, 'Могу показать офис', 'Могу показать город'), 'Могу менторить', 'Могу поменторить') END,
    roles = CASE WHEN cardinality(roles) = 0 THEN ARRAY['Циник', 'Пиво', 'Linux']::TEXT[] ELSE roles END,
    hobbies = CASE WHEN cardinality(hobbies) = 0 THEN ARRAY['Велосипед', 'Космос', 'stonks']::TEXT[] ELSE hobbies END,
    links = CASE WHEN cardinality(links) = 0 THEN ARRAY['https://github.com/timur-go']::TEXT[] ELSE links END
WHERE id = 'u7';

UPDATE users SET
    telegram_handle = CASE WHEN telegram_handle = '' THEN 'sardana_art' ELSE telegram_handle END,
    full_name = CASE WHEN full_name = '' THEN 'Сардана Егорова' ELSE full_name END,
    nickname = CASE WHEN nickname = '' THEN 'sardana_art' ELSE nickname END,
    avatar_url = CASE WHEN avatar_url = '' THEN '/mocks/avatar-sardaana.jpg' ELSE avatar_url END,
    banner_url = CASE WHEN banner_url = '' THEN '/mocks/cover-sardaana.jpg' ELSE banner_url END,
    country = CASE WHEN country = '' THEN 'Россия' ELSE country END,
    city = CASE WHEN city = '' THEN 'Владивосток' ELSE city END,
    bio = CASE WHEN bio = '' THEN 'Иллюстратор. Рисую Север, пью чай и пишу маленькие истории.' ELSE bio END,
    occupation = CASE WHEN occupation = '' THEN 'Иллюстратор' ELSE occupation END,
    company = CASE WHEN company = '' THEN 'Студия «Восток»' ELSE company END,
    club_offers = CASE WHEN cardinality(club_offers) = 0 THEN ARRAY['Открыт к общению', 'Готов выпить кофе']::TEXT[] ELSE array_replace(array_replace(club_offers, 'Могу показать офис', 'Могу показать город'), 'Могу менторить', 'Могу поменторить') END,
    roles = CASE WHEN cardinality(roles) = 0 THEN ARRAY['Люблю уединение', 'Котики', 'Чай']::TEXT[] ELSE roles END,
    hobbies = CASE WHEN cardinality(hobbies) = 0 THEN ARRAY['Пишу', 'Фотографирую', 'Книги']::TEXT[] ELSE hobbies END,
    links = CASE WHEN cardinality(links) = 0 THEN ARRAY['https://t.me/sardana_art']::TEXT[] ELSE links END
WHERE id = 'u8';

UPDATE users SET
    telegram_handle = CASE WHEN telegram_handle = '' THEN 'dmitry_dev' ELSE telegram_handle END,
    full_name = CASE WHEN full_name = '' THEN 'Дмитрий Ли' ELSE full_name END,
    nickname = CASE WHEN nickname = '' THEN 'dmitry_dev' ELSE nickname END,
    avatar_url = CASE WHEN avatar_url = '' THEN '/mocks/avatar-ayaan.jpg' ELSE avatar_url END,
    banner_url = CASE WHEN banner_url = '' THEN '/mocks/cover-ayaan.jpg' ELSE banner_url END,
    country = CASE WHEN country = '' THEN 'Германия' ELSE country END,
    city = CASE WHEN city = '' THEN 'Берлин' ELSE city END,
    bio = CASE WHEN bio = '' THEN 'Frontend-разработчик на удалёнке. Учу языки и собираю гаджеты.' ELSE bio END,
    occupation = CASE WHEN occupation = '' THEN 'Frontend-разработчик' ELSE occupation END,
    company = CASE WHEN company = '' THEN 'Remote' ELSE company END,
    club_offers = CASE WHEN cardinality(club_offers) = 0 THEN ARRAY['Ищу ментора', 'Готов помочь советом']::TEXT[] ELSE array_replace(array_replace(club_offers, 'Могу показать офис', 'Могу показать город'), 'Могу менторить', 'Могу поменторить') END,
    roles = CASE WHEN cardinality(roles) = 0 THEN ARRAY['Пора валить', 'Трудоголик', 'Сова']::TEXT[] ELSE roles END,
    hobbies = CASE WHEN cardinality(hobbies) = 0 THEN ARRAY['Гаджеты', 'Языки', 'Велосипед']::TEXT[] ELSE hobbies END,
    links = CASE WHEN cardinality(links) = 0 THEN ARRAY['https://github.com/dmitry-dev']::TEXT[] ELSE links END
WHERE id = 'u9';

UPDATE users SET
    telegram_handle = CASE WHEN telegram_handle = '' THEN 'aiti_petrova' ELSE telegram_handle END,
    full_name = CASE WHEN full_name = '' THEN 'Айталина Петрова' ELSE full_name END,
    nickname = CASE WHEN nickname = '' THEN 'aiti_petrova' ELSE nickname END,
    avatar_url = CASE WHEN avatar_url = '' THEN '/mocks/avatar-lena.jpg' ELSE avatar_url END,
    banner_url = CASE WHEN banner_url = '' THEN '/mocks/cover-lena.jpg' ELSE banner_url END,
    country = CASE WHEN country = '' THEN 'США' ELSE country END,
    city = CASE WHEN city = '' THEN 'Нью-Йорк' ELSE city END,
    bio = CASE WHEN bio = '' THEN 'Data analyst в Bloomberg. Бегаю по утрам и мечтаю вернуться на родину.' ELSE bio END,
    occupation = CASE WHEN occupation = '' THEN 'Data Analyst' ELSE occupation END,
    company = CASE WHEN company = '' THEN 'Bloomberg' ELSE company END,
    club_offers = CASE WHEN cardinality(club_offers) = 0 THEN ARRAY['Открыт к общению', 'Хочу дружить']::TEXT[] ELSE array_replace(array_replace(club_offers, 'Могу показать офис', 'Могу показать город'), 'Могу менторить', 'Могу поменторить') END,
    roles = CASE WHEN cardinality(roles) = 0 THEN ARRAY['Феминист*ка', 'Люблю людей', 'Здоровое питание']::TEXT[] ELSE roles END,
    hobbies = CASE WHEN cardinality(hobbies) = 0 THEN ARRAY['Бегаю', 'Йога', 'Путешествую']::TEXT[] ELSE hobbies END,
    links = CASE WHEN cardinality(links) = 0 THEN ARRAY['https://www.linkedin.com/in/aiti-petrova/']::TEXT[] ELSE links END
WHERE id = 'u10';

UPDATE users SET
    telegram_handle = CASE WHEN telegram_handle = '' THEN 'erkin_b' ELSE telegram_handle END,
    full_name = CASE WHEN full_name = '' THEN 'Эркин Беков' ELSE full_name END,
    nickname = CASE WHEN nickname = '' THEN 'erkin_b' ELSE nickname END,
    avatar_url = CASE WHEN avatar_url = '' THEN '/mocks/avatar-placeholder.jpg' ELSE avatar_url END,
    banner_url = CASE WHEN banner_url = '' THEN '/mocks/cover-placeholder.jpg' ELSE banner_url END,
    country = CASE WHEN country = '' THEN 'Турция' ELSE country END,
    city = CASE WHEN city = '' THEN 'Стамбул' ELSE city END,
    bio = CASE WHEN bio = '' THEN 'Предприниматель, обжарщик кофе. Люблю яхты, машины и новые знакомства.' ELSE bio END,
    occupation = CASE WHEN occupation = '' THEN 'Предприниматель' ELSE occupation END,
    company = CASE WHEN company = '' THEN 'Coffee Roasters' ELSE company END,
    club_offers = CASE WHEN cardinality(club_offers) = 0 THEN ARRAY['Могу показать город', 'Могу поменторить']::TEXT[] ELSE array_replace(array_replace(club_offers, 'Могу показать офис', 'Могу показать город'), 'Могу менторить', 'Могу поменторить') END,
    roles = CASE WHEN cardinality(roles) = 0 THEN ARRAY['Свой бизнес', 'Экспериментатор', 'Кофе']::TEXT[] ELSE roles END,
    hobbies = CASE WHEN cardinality(hobbies) = 0 THEN ARRAY['Путешествую', 'Автомобили', 'Яхты']::TEXT[] ELSE hobbies END,
    links = CASE WHEN cardinality(links) = 0 THEN ARRAY['https://t.me/erkin_b']::TEXT[] ELSE links END
WHERE id = 'u11';

UPDATE users SET
    telegram_handle = CASE WHEN telegram_handle = '' THEN 'naryyaana' ELSE telegram_handle END,
    full_name = CASE WHEN full_name = '' THEN 'Нарыйаана Слепцова' ELSE full_name END,
    nickname = CASE WHEN nickname = '' THEN 'naryyaana' ELSE nickname END,
    avatar_url = CASE WHEN avatar_url = '' THEN '/mocks/avatar-sardaana.jpg' ELSE avatar_url END,
    banner_url = CASE WHEN banner_url = '' THEN '/mocks/cover-sardaana.jpg' ELSE banner_url END,
    country = CASE WHEN country = '' THEN 'Япония' ELSE country END,
    city = CASE WHEN city = '' THEN 'Токио' ELSE city END,
    bio = CASE WHEN bio = '' THEN 'UX-исследователь в Rakuten. Люблю языки, танцы и разговоры о культуре.' ELSE bio END,
    occupation = CASE WHEN occupation = '' THEN 'UX-исследователь' ELSE occupation END,
    company = CASE WHEN company = '' THEN 'Rakuten' ELSE company END,
    club_offers = CASE WHEN cardinality(club_offers) = 0 THEN ARRAY['Готов помочь советом', 'Хочу дружить']::TEXT[] ELSE array_replace(array_replace(club_offers, 'Могу показать офис', 'Могу показать город'), 'Могу менторить', 'Могу поменторить') END,
    roles = CASE WHEN cardinality(roles) = 0 THEN ARRAY['Люблю уединение', 'Люблю людей', 'Веган']::TEXT[] ELSE roles END,
    hobbies = CASE WHEN cardinality(hobbies) = 0 THEN ARRAY['Языки', 'Книги', 'Танцы']::TEXT[] ELSE hobbies END,
    links = CASE WHEN cardinality(links) = 0 THEN ARRAY['https://t.me/naryyaana']::TEXT[] ELSE links END
WHERE id = 'u12';

UPDATE users SET club_offers = array_replace(array_replace(club_offers, 'Могу показать офис', 'Могу показать город'), 'Могу менторить', 'Могу поменторить');
