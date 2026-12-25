namespace Keshvam.Api.Setup;

/// <summary>Private folder for sign-in keys and the first temporary password. It is never served to visitors.</summary>
public class PrivateFiles(string folder)
{
    private string FirstLogin => Path.Combine(folder, "first-login.txt");
    public string Keys => Path.Combine(folder, "keys");

    public string Remember(string user, string password)
    {
        Directory.CreateDirectory(folder);
        File.WriteAllText(FirstLogin, $"Username: {user}\r\nPassword: {password}\r\n\r\nYou will choose a new password at first login. This file is then removed.\r\n");
        return FirstLogin;
    }
    public void Forget() { if (File.Exists(FirstLogin)) File.Delete(FirstLogin); }
}
