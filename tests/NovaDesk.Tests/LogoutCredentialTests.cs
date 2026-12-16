using System.IdentityModel.Tokens.Jwt;
using System.Text;
using Microsoft.AspNetCore.Hosting;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.FileProviders;
using Microsoft.IdentityModel.Tokens;
using NovaDesk.Api.Modules.Identity;
using Xunit;

namespace NovaDesk.Tests;
public class LogoutCredentialTests
{
    private const string Key = "Synthetic-test-key-only-at-least-32-bytes-long";
    private static LogoutCredentialService Service(string key = Key) => new(new ConfigurationBuilder().AddInMemoryCollection(new Dictionary<string,string?> {
        ["Jwt:Key"] = key, ["Jwt:Issuer"] = "NovaDesk", ["Jwt:Audience"] = "NovaDesk.Web"
    }).Build(), new TestEnvironment());
    private static AuthSession Session() => new() { UserId = Guid.NewGuid(), TenantId = Guid.NewGuid(), ExpiresAt = DateTimeOffset.UtcNow.AddDays(7) };
    [Fact] public void Proof_binds_identity_and_absolute_expiry() {
        var s = Session(); var service = Service(); var proof = service.Validate(service.Create(s))!;
        Assert.Equal(s.Id, proof.SessionId); Assert.Equal(s.UserId, proof.UserId); Assert.Equal(s.TenantId, proof.TenantId);
        Assert.Equal(s.ExpiresAt.ToUnixTimeSeconds(), proof.ExpiresAt);
    }
    [Fact] public void Separate_instances_with_same_key_validate() { var s = Session(); Assert.True(Service().Matches(Service().Create(s), s)); }
    [Fact] public void Other_key_rejected() => Assert.Null(Service("Another-synthetic-secret-at-least-32-bytes").Validate(Service().Create(Session())));
    [Theory] [InlineData("")] [InlineData("bad")] [InlineData("a.b.c")] [InlineData("00000000-0000-0000-0000-000000000001")]
    public void Invalid_proof_rejected(string value) => Assert.Null(Service().Validate(value));
    [Fact] public void Expired_proof_rejected() { var s=Session(); s.ExpiresAt=DateTimeOffset.UtcNow.AddMinutes(-1); Assert.Null(Service().Validate(Service().Create(s))); }
    [Theory] [InlineData("sid")] [InlineData("uid")] [InlineData("tid")] [InlineData("exp")]
    public void Session_mismatch_rejected(string part) {
        var s=Session(); var token=Service().Create(s);
        switch(part) { case "sid": s.Id=Guid.NewGuid(); break; case "uid": s.UserId=Guid.NewGuid(); break; case "tid": s.TenantId=Guid.NewGuid(); break; default:s.ExpiresAt=s.ExpiresAt.AddHours(1);break; }
        Assert.False(Service().Matches(token,s));
    }
    [Theory] [InlineData("aud")] [InlineData("iss")] [InlineData("purpose")] [InlineData("typ")]
    public void Signed_wrong_purpose_type_audience_issuer_rejected(string field) {
        var jwt=new JwtSecurityTokenHandler().ReadJwtToken(Service().Create(Session()));
        if(field=="typ")jwt.Header[field]="JWT";else jwt.Payload[field]="wrong";
        var signed=new JwtSecurityToken(new JwtHeader(new SigningCredentials(new SymmetricSecurityKey(Encoding.UTF8.GetBytes(Key)),SecurityAlgorithms.HmacSha256)),jwt.Payload);
        signed.Header["typ"]=jwt.Header["typ"];
        Assert.Null(Service().Validate(new JwtSecurityTokenHandler().WriteToken(signed)));
    }
    [Fact] public void Tampered_signature_rejected() { var t=Service().Create(Session()); var i=t.LastIndexOf('.')+1; t=t[..i]+(t[i]=='a'?'b':'a')+t[(i+1)..]; Assert.Null(Service().Validate(t)); }
    [Fact] public void Refresh_rotation_does_not_change_logout_proof() { var s=Session(); var t=Service().Create(s); s.RefreshHash="new";s.Version=Guid.NewGuid();Assert.True(Service().Matches(t,s));Assert.Equal(t,Service().Create(s)); }
    [Theory] [InlineData("Production",true)] [InlineData("Development",false)]
    public void Cookie_policy(string environment,bool secure) {
        var expiry=DateTimeOffset.UtcNow.AddDays(7);var c=AuthCookies.Options(new TestEnvironment { EnvironmentName=environment },expiry);
        Assert.True(c.HttpOnly);Assert.Equal(secure,c.Secure);Assert.Equal(Microsoft.AspNetCore.Http.SameSiteMode.Strict,c.SameSite);Assert.Equal("/api/auth",c.Path);Assert.Equal(expiry,c.Expires);
    }
    [Fact] public void Refresh_prefix_is_only_session_consistency_hint() { var s=Session();var raw=TokenService.NewRefresh(s);Assert.True(LogoutCredentialService.HasSessionPrefix(raw,s.Id));Assert.False(LogoutCredentialService.HasSessionPrefix(raw,Guid.NewGuid()));Assert.Null(Service().Validate(raw)); }
    private sealed class TestEnvironment : IWebHostEnvironment {
        public string EnvironmentName {get;set;}="Development";
        public string ApplicationName {get;set;}="Tests";
        public string WebRootPath {get;set;}="";
        public string ContentRootPath {get;set;}="";
        public IFileProvider WebRootFileProvider {get;set;}=new NullFileProvider();
        public IFileProvider ContentRootFileProvider {get;set;}=new NullFileProvider();
    }
}
