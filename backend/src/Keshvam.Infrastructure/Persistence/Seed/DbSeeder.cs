using System.Security.Cryptography;
using Keshvam.Application.Users;
using Keshvam.Infrastructure.Persistence;
using Keshvam.Infrastructure.Storage;
using SkiaSharp;

namespace Keshvam.Infrastructure.Persistence.Seed;

/// <summary>Fills an empty database once. It never runs again after the first admin exists.</summary>
public class DbSeeder(AppDbContext db, IPasswordService passwords, StorageOptions storage)
{
    /// <returns>The first password if one was generated, otherwise null.</returns>
    public async Task<string?> SeedAsync(string username, string? password)
    {
        if (await db.AdminUsers.AnyAsync()) return null;
        var generated = string.IsNullOrWhiteSpace(password) ? RandomNumberGenerator.GetString("abcdefghjkmnpqrstuvwxyzABCDEFGHJKMNPQRSTUVWXYZ23456789", 16) : null;
        db.AdminUsers.Add(new AdminUser { Username = username, DisplayName = "Administrator", PasswordHash = passwords.Hash(generated ?? password!), SecurityStamp = UserService.NewStamp(), MustChangePassword = true });
        AddTrips(); AddOthers(); AddMedia();
        await db.SaveChangesAsync();
        return generated;
    }

    private static string Img(string n) => $"/uploads/seed/{n}.webp";

    private void AddTrips()
    {
        var n = 1;
        void Add(TripType type, string rows, int featured)
        {
            var k = 0;
            foreach (var r in rows.Split('\n', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries))
            {
                var p = r.Split('|');
                db.Trips.Add(new Trip { Type = type, Slug = p[0], Title = p[1], Summary = p[2], PhotoFocus = int.Parse(p[3]), Photo = Img(p.Length > 4 ? p[4] : p[0]), IsFeatured = k++ < featured, SortOrder = n++ });
            }
        }
        Add(TripType.International, """
            dubai|Dubai|Burj Khalifa, desert safari, old souks|50
            bali|Bali|Lake temples, rice terraces, Nusa Penida|40
            maldives|Maldives|Overwater villas, reefs, island hopping|45
            vietnam|Vietnam|Ha Long Bay, Hoi An, the Golden Bridge|45
            singapore|Singapore|Marina Bay, Sentosa, Gardens by the Bay|62
            thailand|Thailand|Phuket, Krabi, Bangkok temples|72
            europe|Europe|Swiss Alps, Paris, Rome|48
            bhutan|Bhutan|Tiger's Nest, Punakha, Paro valley|30
            east-africa|East Africa|Masai Mara, Serengeti, Kilimanjaro|42
            south-africa|South Africa|Durban coast, Cape Town, safari parks|55
            malaysia|Malaysia|Petronas Towers, Langkawi, Genting|42
            sri-lanka|Sri Lanka|Sigiriya, Kandy, southern beaches|68
            nepal|Nepal|Kathmandu, Pokhara, Himalayan views|62
            hong-kong|Hong Kong|Victoria Peak, harbour, theme parks|70
            macau|Macau|Cotai Strip, Senado Square, old town|66
            azerbaijan|Azerbaijan|Baku, Flame Towers, Gobustan|72
            mauritius|Mauritius|Port Louis, lagoons, Chamarel|50
            seychelles|Seychelles|Granite beaches, La Digue, Praslin|40
            """, 10);
        Add(TripType.India, """
            kerala|Kerala|Backwaters, Munnar, Kovalam|66
            kashmir|Kashmir|Dal Lake, Gulmarg, Pahalgam|62
            rajasthan|Rajasthan|Jaipur, Udaipur, Jaisalmer|50
            leh-ladakh|Leh Ladakh|Pangong Tso, Nubra, high passes|50|ladakh
            goa|Goa|Beaches, old churches, Fontainhas|52
            andaman|Andaman & Nicobar|Havelock, Radhanagar, reefs|78
            sikkim|Sikkim|Tsomgo Lake, Gangtok, Pelling|78
            himachal|Himachal|Manali, Shimla, Spiti|50
            uttarakhand|Uttarakhand|Mussoorie, Nainital, Rishikesh|55
            meghalaya|Meghalaya|Cherrapunji falls, living root bridges|50
            assam|Assam|Tea gardens, Kaziranga|30
            arunachal|Arunachal Pradesh|Tawang, Ziro, Dirang|60
            gujarat|Gujarat|Statue of Unity, Gir, Rann of Kutch|18
            maharashtra|Maharashtra|Mumbai, Mahabaleshwar, Ajanta|50
            madhya-pradesh|Madhya Pradesh|Orchha, Khajuraho, Kanha|62
            uttar-pradesh|Uttar Pradesh|Varanasi ghats, Agra, Ayodhya|62
            """, 10);
        Add(TripType.Custom, """
            family-holiday|Family holiday|Easy days, short drives and stays that suit every age|52|goa
            honeymoon|Honeymoon|Quiet stays and time for two, by the sea or in the hills|45|maldives
            corporate-tour|Corporate tour|Travel, rooms and group activities planned for your team|62|singapore
            adventure-trip|Adventure trip|Treks, high passes and road trips at your pace|50|leh-ladakh-road
            weekend-getaway|Weekend getaway|Two or three days away without the planning|50|kerala-boat
            """.Replace("leh-ladakh-road", "ladakh"), 0);

        var kerala = db.Trips.Local.First(t => t.Slug == "kerala");
        kerala.Description = "Tea hills, a night on a houseboat, and the sea at the end of it.";
        kerala.Note = "Sample itinerary. Replace it with your real package before launch.";
        kerala.Nights = 5; kerala.StartCity = "Kochi"; kerala.EndCity = "Thiruvananthapuram";
        string[] days = ["Arrive in Kochi|Airport pickup, Fort Kochi walk and the Chinese fishing nets at sunset.", "Kochi to Munnar|Drive up through the tea estates, with a stop at Cheeyappara falls.", "Munnar|Eravikulam National Park, Mattupetty dam and a tea museum visit.", "Munnar to Alleppey|Board a private houseboat. Lunch and dinner are cooked on board.", "Alleppey to Kovalam|Morning on the backwaters, then south to the beach.", "Depart|Free morning, then transfer to Thiruvananthapuram airport."];
        kerala.Days = [.. days.Select((d, i) => new TripDay { DayNumber = i + 1, Title = d.Split('|')[0], Text = d.Split('|')[1] })];
        string[] inc = ["Hotels and one houseboat night", "Daily breakfast", "Private car with driver", "Sightseeing as listed", "Airport transfers", "24/7 trip support"];
        kerala.Inclusions = [.. inc.Select((t, i) => new TripInclusion { SortOrder = i, Text = t }), new() { SortOrder = 9, Text = "Flights", IsIncluded = false }];
        kerala.Photos = [new() { Url = Img("kerala-boat"), Alt = "Houseboat moored among palms" }];
    }

    private void AddOthers()
    {
        db.Services.AddRange(
            new() { SortOrder = 1, Icon = "bag", Title = "Holiday packages", Summary = "Beach, mountain, family, honeymoon and corporate tours, shaped around your budget.", Photo = Img("andaman"), Details = "Choose from international and Indian destinations, or start from an idea of your own. We explain what is included and help you compare options before you decide." },
            new() { SortOrder = 2, Icon = "plane", Title = "Flights, trains, cruises, hotels", Summary = "One team books every leg of the journey, with no hidden charges.", Photo = Img("dubai"), Details = "Whether you are flying abroad, taking a scenic train, joining a cruise or checking into a hotel, we arrange the bookings together and send one confirmation." },
            new() { SortOrder = 3, Icon = "passport", Title = "Visa and passport help", Summary = "From documents to application tracking, we handle each step with you.", Photo = Img("europe"), Details = "We guide you through the paperwork, help you prepare the application and track it until there is an answer." },
            new() { SortOrder = 4, Icon = "shield", Title = "Travel insurance", Summary = "Cover for you and your family while you explore.", Photo = Img("himachal"), Details = "Ask us about cover when you plan the trip, so it is in place before you leave." });
        db.Reviews.AddRange(
            new() { SortOrder = 1, CustomerName = "Hemangika Jadeja", TripName = "Leh Ladakh", Photo = Img("person-1"), Quote = "The itinerary and reservations of hotels were done perfectly. Overall travel was wonderful and is must recommended to book holidays with them." },
            new() { SortOrder = 2, CustomerName = "Priyanka Patel", TripName = "Vietnam", Photo = Img("person-3"), Quote = "They keep in touch with us constantly so we don't find any difficulties. Looking forward to book all my upcoming trips from Keshvam only." },
            new() { SortOrder = 3, CustomerName = "Vidhi Patel", TripName = "Bali", Photo = Img("person-2"), Quote = "Had a great experience with Keshvam Holidays. I will always choose Keshvam Holidays for our future trips." },
            new() { SortOrder = 4, CustomerName = "Mrugesh Vaghela", TripName = "Phuket & Krabi", Photo = Img("person-4"), Quote = "This is our first trip with Keshvam Holidays at Phuket & Krabi. We enjoyed a lot at trip." });
        // Hidden until staff add real roles and photos.
        db.Team.AddRange(
            new() { SortOrder = 1, Name = "Rahul Parmar", Role = "Add role", IsPublished = false },
            new() { SortOrder = 2, Name = "Ashok Lagdhir", Role = "Add role", IsPublished = false });
    }

    private void AddMedia()
    {
        var dir = Path.Combine(storage.UploadsPath, "seed");
        if (!Directory.Exists(dir)) return;
        foreach (var f in Directory.GetFiles(dir, "*.webp").Order())
        {
            using var codec = SKCodec.Create(f);
            db.Media.Add(new MediaAsset { Url = $"/uploads/seed/{Path.GetFileName(f)}", OriginalName = Path.GetFileName(f), Width = codec?.Info.Width ?? 0, Height = codec?.Info.Height ?? 0, Bytes = new FileInfo(f).Length });
        }
    }
}
